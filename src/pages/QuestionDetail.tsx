// 閲覧ページ ＋ コメント1件
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { MeatballMenu, QuestionFormModal } from './QuestionBoard'
import type { MeatballItem } from './QuestionBoard'
import {
    COMMENT_BODY_MAX,
    addComment,
    canDeleteComment,
    canEditComment,
    deleteComment,
    deleteQuestion,
    formatRelative,
    updateComment,
    updateQuestion,
    useBoardMe,
    useQuestion,
    userNameOf,
    validateComment,
} from '../lib/board'
import type { Comment } from '../lib/board'
import { initialOf } from '../lib/avatar'
import './QuestionDetail.css'

/* ================================================================
   コメント1件（cm-）
   ・編集（コメント投稿者のみ）
   ・削除（コメント投稿者と質問投稿者）
   ・返信（通常コメントにだけ。返信の返信は作らない）
   ================================================================ */

function CommentItem({
    comment,
    replies = [],
    questionAuthorId,
    meId,
}: {
    comment: Comment
    replies?: Comment[]
    questionAuthorId: string
    meId: string
}) {
    const authorName = userNameOf(comment.authorId)
    const isReply = comment.parentId !== null
    // 質問を立てた人のコメントには「質問者」と付ける（誰の回答か分かるように）
    const isByQuestionAuthor = comment.authorId === questionAuthorId

    const [isEditing, setIsEditing] = useState(false)
    const [isReplying, setIsReplying] = useState(false)
    const [editDraft, setEditDraft] = useState(comment.body)
    const [replyDraft, setReplyDraft] = useState('')
    const [error, setError] = useState<string | null>(null)

    // 削除は確認してから。返信も一緒に消えることを伝える
    function handleDelete() {
        const message =
            replies.length > 0
                ? 'このコメントを削除しますか？\n返信もすべて削除されます。'
                : 'このコメントを削除しますか？'
        if (!window.confirm(message)) return
        deleteComment(comment.id)
    }

    // ミートボールの中身。権限が無ければ空になり、メニューごと出ない
    const menuItems: MeatballItem[] = [
        ...(canEditComment(comment, meId)
            ? [
                {
                    label: '編集する',
                    onClick: () => {
                        setEditDraft(comment.body)
                        setError(null)
                        setIsEditing(true)
                    },
                },
            ]
            : []),
        ...(canDeleteComment(comment, questionAuthorId, meId)
            ? [{ label: '削除する', onClick: handleDelete, danger: true }]
            : []),
    ]

    function handleSaveEdit() {
        const message = validateComment(editDraft)
        if (message) {
            setError(message)
            return
        }
        updateComment(comment.id, editDraft)
        setIsEditing(false)
        setError(null)
    }

    function handleReply() {
        const message = validateComment(replyDraft)
        if (message) {
            setError(message)
            return
        }
        addComment(comment.questionId, replyDraft, meId, comment.id)
        setReplyDraft('')
        setIsReplying(false)
        setError(null)
    }

    return (
        <li className={isReply ? 'cm-item is-reply' : 'cm-item'}>
            <span className="cm-avatar" aria-hidden="true">
                {initialOf(authorName)}
            </span>

            <div className="cm-main">
                {/* ==== 誰のコメントか ==== */}
                <div className="cm-head">
                    <span className="cm-name">{authorName}</span>
                    {isByQuestionAuthor && <span className="cm-badge">質問者</span>}
                    <time className="cm-time" dateTime={comment.createdAt}>
                        {formatRelative(comment.createdAt)}
                    </time>
                    {comment.updatedAt && <span className="cm-edited">編集済み</span>}
                    <div className="cm-menu">
                        <MeatballMenu items={menuItems} label="コメントの操作" />
                    </div>
                </div>

                {/* ==== 本文 or 編集フォーム ==== */}
                {isEditing ? (
                    <div className="cm-form">
                        <textarea
                            className="cm-textarea"
                            value={editDraft}
                            maxLength={COMMENT_BODY_MAX}
                            rows={4}
                            onChange={(event) => setEditDraft(event.target.value)}
                        />
                        <div className="cm-form-actions">
                            <button
                                type="button"
                                className="cm-btn cm-btn-ghost"
                                onClick={() => {
                                    setIsEditing(false)
                                    setError(null)
                                }}
                            >
                                キャンセル
                            </button>
                            <button type="button" className="cm-btn" onClick={handleSaveEdit}>
                                保存
                            </button>
                        </div>
                    </div>
                ) : (
                    <p className="cm-text">{comment.body}</p>
                )}

                {/* 返信は通常コメントにだけ付ける（階層を1つに抑えるため） */}
                {!isEditing && !isReply && (
                    <button
                        type="button"
                        className="cm-reply-btn"
                        onClick={() => {
                            setIsReplying((open) => !open)
                            setError(null)
                        }}
                    >
                        {isReplying ? '返信をやめる' : '返信する'}
                    </button>
                )}

                {/* ==== 返信の入力欄 ==== */}
                {isReplying && (
                    <div className="cm-form">
                        <textarea
                            className="cm-textarea"
                            value={replyDraft}
                            maxLength={COMMENT_BODY_MAX}
                            rows={3}
                            placeholder={`${authorName}さんへの返信`}
                            onChange={(event) => setReplyDraft(event.target.value)}
                        />
                        <div className="cm-form-actions">
                            <button
                                type="button"
                                className="cm-btn cm-btn-ghost"
                                onClick={() => {
                                    setIsReplying(false)
                                    setError(null)
                                }}
                            >
                                キャンセル
                            </button>
                            <button type="button" className="cm-btn" onClick={handleReply}>
                                返信する
                            </button>
                        </div>
                    </div>
                )}

                {error && <p className="cm-error">{error}</p>}

                {/* ==== 返信一覧 ==== */}
                {replies.length > 0 && (
                    <ul className="cm-replies">
                        {replies.map((reply) => (
                            <CommentItem
                                key={reply.id}
                                comment={reply}
                                questionAuthorId={questionAuthorId}
                                meId={meId}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </li>
    )
}

/* ================================================================
   閲覧ページ本体（qd-）
   ================================================================ */

export default function QuestionDetail() {
    const { id } = useParams()
    // まだ見つかっていない場合があるので、いったん別名で受ける
    const { question: found, threads } = useQuestion(id)
    const me = useBoardMe()
    const navigate = useNavigate()

    // 質問の編集中フラグ / 新しいコメントの下書き
    const [isEditing, setIsEditing] = useState(false)
    const [draft, setDraft] = useState('')
    const [error, setError] = useState<string | null>(null)

    // 1ステップ戻る。履歴が無い（別サイトから来た）ときは一覧へ
    function goBack() {
        const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
        if (idx > 0) navigate(-1)
        else navigate('/questions')
    }

    // 削除された / 存在しないIDのとき
    if (!found) {
        return (
            <div className="qd-page">
                <button type="button" className="qd-back" onClick={goBack}>
                    ← 戻る
                </button>
                <p className="qd-empty">この質問は削除されたか、見つかりません。</p>
                <button type="button" className="qd-btn" onClick={() => navigate('/questions')}>
                    質問一覧へ
                </button>
            </div>
        )
    }

    // ここから先は null でないことが確定している
    const question = found
    const authorName = userNameOf(question.authorId)
    const isAuthor = question.authorId === me.id
    // コメント数は返信も含めて数える
    const commentCount = threads.reduce((total, thread) => total + 1 + thread.replies.length, 0)

    // 質問のメニュー（投稿者だけ編集・削除）
    const menuItems: MeatballItem[] = isAuthor
        ? [
            { label: '編集する', onClick: () => setIsEditing(true) },
            {
                label: '削除する',
                onClick: () => {
                    if (!window.confirm('この質問を削除しますか？\nコメントもすべて削除されます。')) return
                    deleteQuestion(question.id)
                    navigate('/questions', { replace: true })
                },
                danger: true,
            },
        ]
        : []

    // コメントの投稿
    function handleComment() {
        const message = validateComment(draft)
        if (message) {
            setError(message)
            return
        }
        // コメント投稿
        addComment(question.id, draft, me.id)
        setDraft('')
        setError(null)
    }

    return (
        <div className="qd-page">
            <button type="button" className="qd-back" onClick={goBack}>
                ← 戻る
            </button>

            {/* ==== 質問本体 ==== */}
            <article className="qd-question">
                <div className="qd-head">
                    <h1 className="qd-title">{question.title}</h1>
                    <div className="qd-menu">
                        <MeatballMenu items={menuItems} label="質問の操作" />
                    </div>
                </div>

                <div className="qd-author">
                    <span className="qd-avatar" aria-hidden="true">
                        {initialOf(authorName)}
                    </span>
                    <span className="qd-name">{authorName}</span>
                    <time className="qd-time" dateTime={question.createdAt}>
                        {formatRelative(question.createdAt)}
                    </time>
                    {question.updatedAt && <span className="qd-edited">編集済み</span>}
                </div>

                <p className="qd-body">{question.body}</p>
            </article>

            {/* ==== コメント ==== */}
            <section className="qd-comments">
                <h2 className="qd-comments-title">
                    コメント<span className="qd-comments-count">{commentCount}</span>
                </h2>

                {/* 新規コメントの入力欄 */}
                <div className="qd-form">
                    <textarea
                        className="qd-textarea"
                        value={draft}
                        maxLength={COMMENT_BODY_MAX}
                        rows={4}
                        placeholder="コメントを書く"
                        onChange={(event) => setDraft(event.target.value)}
                    />
                    <div className="qd-form-actions">
                        <span className="qd-form-count">
                            {draft.length} / {COMMENT_BODY_MAX}
                        </span>
                        <button type="button" className="qd-btn" onClick={handleComment}>
                            コメントする
                        </button>
                    </div>
                </div>

                {error && <p className="qd-error">{error}</p>}

                {/* コメント一覧（返信は CommentItem の中でぶら下がる） */}
                {threads.length === 0 ? (
                    <p className="qd-comments-empty">
                        まだコメントがありません。最初の1件を書いてみましょう。
                    </p>
                ) : (
                    <ul className="qd-comments-list">
                        {threads.map((thread) => (
                            <CommentItem
                                key={thread.comment.id}
                                comment={thread.comment}
                                replies={thread.replies}
                                questionAuthorId={question.authorId}
                                meId={me.id}
                            />
                        ))}
                    </ul>
                )}
            </section>

            {/* ==== 質問の編集モーダル ==== */}
            <QuestionFormModal
                open={isEditing}
                mode="edit"
                initialTitle={question.title}
                initialBody={question.body}
                onClose={() => setIsEditing(false)}
                onSubmit={(title, body) => {
                    updateQuestion(question.id, title, body)
                    setIsEditing(false)
                }}
            />
        </div>
    )
}
