// 一覧ページ ＋ 質問カード ＋ 作成/編集モーダル ＋ ミートボール
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    QUESTION_BODY_MAX,
    QUESTION_TITLE_MAX,
    createQuestion,
    deleteQuestion,
    excerptOf,
    formatRelative,
    updateQuestion,
    useBoardMe,
    useQuestions,
    userNameOf,
    validateQuestion,
} from '../lib/board'
import type { Question } from '../lib/board'
import { initialOf } from '../lib/avatar'
import './QuestionBoard.css'

/* ================================================================
   ミートボールメニュー（mb-）
   ・押せる項目が0件なら、ボタン自体を出さない（権限が無い人には見えない）
   ================================================================ */

export type MeatballItem = {
    label: string
    onClick: () => void
    // 削除など、赤で出したい項目
    danger?: boolean
}

export function MeatballMenu({ items, label = 'メニュー' }: { items: MeatballItem[]; label?: string }) {
    const [isOpen, setIsOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)

    // 外側をクリックしたとき / Escを押したときに閉じる
    useEffect(() => {
        if (!isOpen) return

        function handlePointerDown(event: MouseEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsOpen(false)
        }

        document.addEventListener('mousedown', handlePointerDown)
        document.addEventListener('keydown', handleKeyDown)
        return () => {
            document.removeEventListener('mousedown', handlePointerDown)
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen])

    if (items.length === 0) return null

    return (
        <div className="mb" ref={rootRef}>
            <button
                type="button"
                className="mb-trigger"
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={(event) => {
                    // カード全体がリンクなので、メニューを開くクリックで遷移させない
                    event.preventDefault()
                    event.stopPropagation()
                    setIsOpen((open) => !open)
                }}
            >
                <span className="mb-dot" />
                <span className="mb-dot" />
                <span className="mb-dot" />
            </button>

            {isOpen && (
                <ul className="mb-menu" role="menu">
                    {items.map((item) => (
                        <li className="mb-item" key={item.label}>
                            <button
                                type="button"
                                role="menuitem"
                                className={item.danger ? 'mb-action is-danger' : 'mb-action'}
                                onClick={(event) => {
                                    event.preventDefault()
                                    event.stopPropagation()
                                    setIsOpen(false)
                                    item.onClick()
                                }}
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

/* ================================================================
   質問カード1枚（qc-）
   ・タイトル / 本文の抜粋100文字 / 投稿者アイコン＋名前 / 投稿日時
   ================================================================ */

function QuestionCard({
    question,
    meId,
    onEdit,
    onDelete,
}: {
    question: Question
    meId: string
    onEdit: (question: Question) => void
    onDelete: (question: Question) => void
}) {
    const authorName = userNameOf(question.authorId)

    // ミートボールの中身は投稿者だけ。空配列ならメニュー自体が出ない
    const menuItems: MeatballItem[] =
        question.authorId === meId
            ? [
                { label: '編集する', onClick: () => onEdit(question) },
                { label: '削除する', onClick: () => onDelete(question), danger: true },
            ]
            : []

    return (
        <li className="qc-item">
            <article className="qc">
                {/* カード全体をタップで詳細へ（リンク内にメニューを入れないため、メニューは外に置く） */}
                <Link className="qc-link" to={`/questions/${question.id}`}>
                    <h2 className="qc-title">{question.title}</h2>
                    <p className="qc-excerpt">{excerptOf(question.body)}</p>

                    <div className="qc-foot">
                        <span className="qc-avatar" aria-hidden="true">
                            {initialOf(authorName)}
                        </span>
                        <span className="qc-name">{authorName}</span>
                        <time className="qc-time" dateTime={question.createdAt}>
                            {formatRelative(question.createdAt)}
                        </time>
                    </div>
                </Link>

                {/* 投稿者だけに見える。右上に重ねる */}
                <div className="qc-menu">
                    <MeatballMenu items={menuItems} label="質問の操作" />
                </div>
            </article>
        </li>
    )
}

/* ================================================================
   質問の作成・編集モーダル（qm-）
   ・新規と編集で見た目を揃えたいので、1つの部品に mode を渡す
   ================================================================ */

export function QuestionFormModal({
    open,
    mode,
    initialTitle = '',
    initialBody = '',
    onClose,
    onSubmit,
}: {
    open: boolean
    mode: 'create' | 'edit'
    initialTitle?: string
    initialBody?: string
    onClose: () => void
    // 入力チェックを通ったときだけ呼ばれる
    onSubmit: (title: string, body: string) => void
}) {
    const [title, setTitle] = useState(initialTitle)
    const [body, setBody] = useState(initialBody)
    const [error, setError] = useState<string | null>(null)

    // 開くたびに初期値を入れ直す（別の質問を編集したときに前の内容が残らないように）
    useEffect(() => {
        if (!open) return
        setTitle(initialTitle)
        setBody(initialBody)
        setError(null)
    }, [open, initialTitle, initialBody])

    // Esc で閉じる
    useEffect(() => {
        if (!open) return

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') onClose()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [open, onClose])

    if (!open) return null

    function handleSubmit() {
        const message = validateQuestion(title, body)
        if (message) {
            setError(message)
            return
        }
        onSubmit(title, body)
    }

    return (
        // 背景（overlay）を押したら閉じる。中身のクリックでは閉じない
        <div
            className="qm-overlay"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div className="qm-modal" role="dialog" aria-modal="true" aria-labelledby="qm-title">
                <h2 className="qm-title" id="qm-title">
                    {mode === 'create' ? '質問を作成' : '質問を編集'}
                </h2>
                <p className="qm-lead">
                    分からないことをそのまま書いて大丈夫です。誰でも投稿できます。
                </p>

                {/* ==== タイトル ==== */}
                <div className="qm-field">
                    <label className="qm-label" htmlFor="qm-title-input">
                        タイトル
                    </label>
                    <input
                        id="qm-title-input"
                        className="qm-input"
                        type="text"
                        value={title}
                        maxLength={QUESTION_TITLE_MAX}
                        placeholder="例）Figmaのコンポーネント化はどこまでやるべき？"
                        onChange={(event) => setTitle(event.target.value)}
                    />
                    <span className="qm-count">
                        {title.length} / {QUESTION_TITLE_MAX}
                    </span>
                </div>

                {/* ==== 本文 ==== */}
                <div className="qm-field">
                    <label className="qm-label" htmlFor="qm-body-input">
                        本文
                    </label>
                    <textarea
                        id="qm-body-input"
                        className="qm-textarea"
                        value={body}
                        maxLength={QUESTION_BODY_MAX}
                        rows={8}
                        placeholder="状況や試したことを書いておくと、答えが集まりやすくなります。"
                        onChange={(event) => setBody(event.target.value)}
                    />
                    <span className="qm-count">
                        {body.length} / {QUESTION_BODY_MAX}
                    </span>
                </div>

                {/* エラーは1か所にまとめて出す（項目ごとに分けると読みにくいため） */}
                {error && <p className="qm-error">{error}</p>}

                <div className="qm-actions">
                    <button type="button" className="qm-btn qm-btn-ghost" onClick={onClose}>
                        キャンセル
                    </button>
                    <button type="button" className="qm-btn" onClick={handleSubmit}>
                        {mode === 'create' ? '投稿する' : '保存する'}
                    </button>
                </div>
            </div>
        </div>
    )
}

/* ================================================================
   一覧ページ本体（qb-）
   ================================================================ */

export default function QuestionBoard() {
    const questions = useQuestions()
    const me = useBoardMe()
    const navigate = useNavigate()

    // 作成モーダルの開閉
    const [isCreating, setIsCreating] = useState(false)
    // 編集中の質問（null なら編集中ではない）
    const [editing, setEditing] = useState<Question | null>(null)

    // 削除は確認してから。成功したら一覧から消える（useQuestions が描き直す）
    function handleDelete(question: Question) {
        if (!window.confirm('この質問を削除しますか？\nコメントもすべて削除されます。')) return
        deleteQuestion(question.id)
    }

    return (
        <div className="qb-page">
            {/* ==== 見出し ==== */}
            <header className="qb-head">
                <div className="qb-head-text">
                    <p className="qb-eyebrow">質問掲示板</p>
                    <h1 className="qb-title">みんなの質問</h1>
                    <p className="qb-lead">困ったことは、ここで聞いてみましょう。</p>
                </div>
                <button type="button" className="qb-add" onClick={() => setIsCreating(true)}>
                    質問を追加
                </button>
            </header>

            {/* ==== 一覧 ==== */}
            {questions.length === 0 ? (
                <p className="qb-empty">
                    まだ質問がありません。「質問を追加」から最初の1件を投稿してみましょう。
                </p>
            ) : (
                <ul className="qb-list">
                    {questions.map((question) => (
                        <QuestionCard
                            key={question.id}
                            question={question}
                            meId={me.id}
                            onEdit={(target) => setEditing(target)}
                            onDelete={handleDelete}
                        />
                    ))}
                </ul>
            )}

            {/* ==== 作成モーダル ==== */}
            <QuestionFormModal
                open={isCreating}
                mode="create"
                onClose={() => setIsCreating(false)}
                onSubmit={(title, body) => {
                    const created = createQuestion(title, body, me.id)
                    setIsCreating(false)
                    // 投稿したら、その質問の詳細へ移動する（投稿できたことが分かるように）
                    if (created) navigate(`/questions/${created.id}`)
                }}
            />

            {/* ==== 編集モーダル（開いているときだけ初期値を渡す） ==== */}
            <QuestionFormModal
                open={editing !== null}
                mode="edit"
                initialTitle={editing?.title ?? ''}
                initialBody={editing?.body ?? ''}
                onClose={() => setEditing(null)}
                onSubmit={(title, body) => {
                    if (!editing) return
                    updateQuestion(editing.id, title, body)
                    setEditing(null)
                }}
            />
        </div>
    )
}
