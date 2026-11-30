// 質問掲示板のデータ層（型 / モック / 更新 / 権限 / 入力チェック）

import { useEffect, useReducer } from 'react'
import { MOCK_MEMBERS } from '../mocks/members'
import { useMe } from './skillswap'
import { moderationError } from './moderation'
import { hueOf } from './avatar'

/* ==== 型 ==== */

// 質問1件
export type Question = {
    id: string
    title: string
    body: string
    authorId: string
    createdAt: string
    // 編集した日時（未編集なら null）。「編集済み」の表示に使う
    updatedAt: string | null
}

// コメント1件（parentId が null なら質問へのコメント、あれば返信）
export type Comment = {
    id: string
    questionId: string
    parentId: string | null
    body: string
    authorId: string
    createdAt: string
    updatedAt: string | null
}

// 画面に出す人（アイコンと名前だけ）
export type BoardUser = {
    id: string
    name: string
}

// 1階層にまとめたコメント（返信は replies に入れる）
export type CommentThread = {
    comment: Comment
    replies: Comment[]
}

/* ==== 制限値 ==== */

export const QUESTION_TITLE_MAX = 60
export const QUESTION_BODY_MAX = 2000
export const COMMENT_BODY_MAX = 500
// 一覧のカードに出す本文の文字数
export const EXCERPT_LENGTH = 100

/* ==== メンバー参照 ==== */

// ID から名前を引くための表（メンバー一覧と同じ名前が出る）
const NAME_BY_ID = new Map(MOCK_MEMBERS.map((member) => [member.id, member.displayName]))

export function userNameOf(userId: string): string {
    return NAME_BY_ID.get(userId) ?? '不明なユーザー'
}

// アイコンの色。IDが同じなら必ず同じ色になる（既存の hueOf を使う）
export function avatarColor(userId: string) {
    const hue = hueOf(userId)
    return {
        background: `hsl(${hue} 70% 94%)`,
        color: `hsl(${hue} 45% 38%)`,
    }
}

/* ==== モックデータ ==== */
// 投稿者は実在のメンバーID。MOCK_MEMBERS[0] がログイン中の人（MOCK_ME）

const U = (index: number) => MOCK_MEMBERS[index].id

const MOCK_QUESTIONS: Question[] = [
    {
        id: 'q1',
        title: 'Figmaのコンポーネント化はどこまでやるべき？',
        body:
            'デザインをFigmaで作っているのですが、どこまでをコンポーネント化すればいいのか迷っています。' +
            'ボタンやカードは当然として、余白の値まで変数にした方がいいのでしょうか。' +
            'チームで3人くらいで触る場合は、細かく分けすぎると逆に扱いにくくなる気もしています。' +
            '実際に運用している人の感覚を聞きたいです。',
        authorId: U(1),
        createdAt: '2026-11-29T18:20:00+09:00',
        updatedAt: null,
    },
    {
        id: 'q2',
        title: 'Reactでフォームのバリデーションはどこに書く？',
        body:
            '入力チェックをコンポーネントに書くか、ロジック側に寄せるかで悩んでいます。' +
            '今はonChangeごとにstateを見てエラーを出しているのですが、画面が増えるとコピペが増えそうで怖いです。',
        authorId: U(2),
        createdAt: '2026-11-28T10:05:00+09:00',
        updatedAt: null,
    },
    {
        id: 'q3',
        title: '発表資料のスライド枚数は何枚くらいがいい？',
        body:
            '10分の発表で、いま25枚あります。多いでしょうか。' +
            '説明したいことが多くて削れないのですが、聞いている人が飽きないか心配です。',
        authorId: U(3),
        createdAt: '2026-11-27T15:42:00+09:00',
        updatedAt: null,
    },
    {
        // 自分（ログイン中）の投稿。編集・削除ボタンが出る確認用
        id: 'q4',
        title: 'gitのブランチ運用、developとfeatureだけで足りる？',
        body:
            'main / develop / feature の3つで回しています。' +
            'リリース前の確認用に別ブランチを挟んだ方がいいのでしょうか。' +
            '規模が4人なので、増やしすぎても管理が大変な気もしています。',
        authorId: U(0),
        createdAt: '2026-11-25T09:30:00+09:00',
        updatedAt: null,
    },
    {
        id: 'q5',
        title: 'CSSのクラス名、どうやって決めていますか',
        body:
            'BEMにするか、要素-役割のkebab-caseにするかでチーム内で意見が分かれました。' +
            '最終的に「要素-役割」に落ち着いたのですが、他のチームはどうしているのか気になります。',
        authorId: U(4),
        createdAt: '2026-11-20T20:11:00+09:00',
        updatedAt: '2026-11-21T08:02:00+09:00',
    },
    {
        id: 'q6',
        title: 'モックデータだけで画面確認を進めるコツはありますか',
        body:
            'APIがまだ無いのでモックで作っています。' +
            'あとから接続するときに詰まりにくい作り方ってあるんでしょうか。',
        authorId: U(5),
        createdAt: '2026-11-12T13:00:00+09:00',
        updatedAt: null,
    },
]

const MOCK_COMMENTS: Comment[] = [
    {
        // 自分の質問に、他の人がコメントした状態
        id: 'c1',
        questionId: 'q1',
        parentId: null,
        body: 'ボタンとカードだけで十分だと思います。余白まで変数にすると、微調整のたびに変数を増やすことになって逆に散らかります。',
        authorId: U(0),
        createdAt: '2026-11-29T19:02:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c2',
        questionId: 'q1',
        parentId: 'c1',
        body: 'なるほど、余白は直接指定でいいんですね。参考にします。',
        authorId: U(1),
        createdAt: '2026-11-29T19:15:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c3',
        questionId: 'q1',
        parentId: null,
        body: '3人で触るなら、色と文字サイズだけ変数にしておくと事故が減ります。',
        authorId: U(2),
        createdAt: '2026-11-30T08:40:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c4',
        questionId: 'q2',
        parentId: null,
        body: 'チェック関数だけ外に出して、呼び出しはコンポーネントに残す形にしています。テストもしやすいです。',
        authorId: U(3),
        createdAt: '2026-11-28T11:20:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c5',
        questionId: 'q3',
        parentId: null,
        body: '10分なら10〜12枚がちょうどいいと思います。1枚1分の計算です。',
        authorId: U(4),
        createdAt: '2026-11-27T16:05:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c6',
        questionId: 'q4',
        parentId: null,
        body: '4人なら3ブランチで足ります。確認用ブランチを挟むと、そのぶんだけマージの手間が増えます。',
        authorId: U(2),
        createdAt: '2026-11-25T10:12:00+09:00',
        updatedAt: null,
    },
    {
        id: 'c7',
        questionId: 'q4',
        parentId: 'c6',
        body: 'ありがとうございます。現状のままで進めます。',
        authorId: U(0),
        createdAt: '2026-11-25T10:30:00+09:00',
        updatedAt: null,
    },
]

/* ==== データの保持 ==== */
// 画面からの操作はこの2つの配列を書き換える。
// Supabase に繋ぐときは、この配列の読み書きを DB 呼び出しに置き換える。

let questions: Question[] = [...MOCK_QUESTIONS]
let comments: Comment[] = [...MOCK_COMMENTS]

// 変更を画面へ知らせる仕組み（登録された関数を呼ぶだけ）
const listeners = new Set<() => void>()

function notify() {
    listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

// データが変わったときに画面を描き直すためのフック
function useSubscribe() {
    const [, force] = useReducer((count: number) => count + 1, 0)
    useEffect(() => subscribe(() => force()), [])
}

/* ==== 取得 ==== */

// 新しい順
function byNewest(a: { createdAt: string }, b: { createdAt: string }) {
    return b.createdAt.localeCompare(a.createdAt)
}

// 古い順（コメントは上から読むので昇順）
function byOldest(a: { createdAt: string }, b: { createdAt: string }) {
    return a.createdAt.localeCompare(b.createdAt)
}

// 質問の一覧（新しい順）
export function useQuestions(): Question[] {
    useSubscribe()
    return [...questions].sort(byNewest)
}

// 質問1件と、そのコメント（コメント＋返信の形）
export function useQuestion(questionId: string | undefined) {
    useSubscribe()
    const question = questions.find((item) => item.id === questionId) ?? null
    const threads = question ? buildThreads(question.id) : []
    return { question, threads }
}

// コメントを「コメント＋その返信」にまとめる（返信の返信は作らない方針）
function buildThreads(questionId: string): CommentThread[] {
    const all = comments.filter((item) => item.questionId === questionId)
    const roots = all.filter((item) => item.parentId === null).sort(byOldest)
    return roots.map((comment) => ({
        comment,
        replies: all.filter((item) => item.parentId === comment.id).sort(byOldest),
    }))
}

/* ==== ログイン中の人 ==== */

// 既存の useMe() をそのまま使う。
// ログインが入れば、投稿者は自動でログイン中の人になる。
export function useBoardMe(): BoardUser {
    const me = useMe()
    return { id: me.id, name: me.displayName }
}

/* ==== 権限判定 ==== */
// 画面ごとに条件を書き分けるとブレるので、判定はここに集める。

export function canEditComment(comment: Comment, meId: string) {
    return comment.authorId === meId
}

// コメントの削除は「コメント投稿者」と「質問投稿者」の両方ができる
export function canDeleteComment(comment: Comment, questionAuthorId: string, meId: string) {
    return comment.authorId === meId || questionAuthorId === meId
}

/* ==== 入力チェック ==== */
// 画面側で if を書かずに済むよう、メッセージを返す形にしている（問題なければ null）

export function validateQuestion(title: string, body: string): string | null {
    if (!title.trim()) return 'タイトルを入力してください。'
    if (title.trim().length > QUESTION_TITLE_MAX) return `タイトルは${QUESTION_TITLE_MAX}文字までです。`
    if (!body.trim()) return '本文を入力してください。'
    if (body.trim().length > QUESTION_BODY_MAX) return `本文は${QUESTION_BODY_MAX}文字までです。`

    // タイトルと本文の両方を、既存の不適切表現チェックにかける
    const titleNg = moderationError(title)
    if (titleNg) return titleNg
    const bodyNg = moderationError(body)
    if (bodyNg) return bodyNg

    return null
}

export function validateComment(body: string): string | null {
    if (!body.trim()) return 'コメントを入力してください。'
    if (body.trim().length > COMMENT_BODY_MAX) return `コメントは${COMMENT_BODY_MAX}文字までです。`

    const ng = moderationError(body)
    if (ng) return ng

    return null
}

/* ==== 更新 ==== */

function newId(prefix: string) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function nowIso() {
    return new Date().toISOString()
}

// 質問を作る（誰でも可）。投稿者はログイン中の人。失敗したら null
export function createQuestion(title: string, body: string, meId: string): Question | null {
    if (validateQuestion(title, body)) return null

    const created: Question = {
        id: newId('q'),
        title: title.trim(),
        body: body.trim(),
        authorId: meId,
        createdAt: nowIso(),
        updatedAt: null,
    }
    questions = [created, ...questions]
    notify()
    return created
}

// 質問を編集する（投稿者のみ。呼び出し側で権限を確認する）
export function updateQuestion(questionId: string, title: string, body: string) {
    if (validateQuestion(title, body)) return

    questions = questions.map((item) =>
        item.id === questionId
            ? { ...item, title: title.trim(), body: body.trim(), updatedAt: nowIso() }
            : item,
    )
    notify()
}

// 質問を削除する（投稿者のみ）。ぶら下がるコメントも一緒に消す
export function deleteQuestion(questionId: string) {
    questions = questions.filter((item) => item.id !== questionId)
    comments = comments.filter((item) => item.questionId !== questionId)
    notify()
}

// コメントを追加する。parentId を渡すと返信になる
export function addComment(
    questionId: string,
    body: string,
    meId: string,
    parentId: string | null = null,
): Comment | null {
    if (validateComment(body)) return null

    const created: Comment = {
        id: newId('c'),
        questionId,
        parentId,
        body: body.trim(),
        authorId: meId,
        createdAt: nowIso(),
        updatedAt: null,
    }
    comments = [...comments, created]
    notify()
    return created
}

// コメントを編集する（コメント投稿者のみ）
export function updateComment(commentId: string, body: string) {
    if (validateComment(body)) return

    comments = comments.map((item) =>
        item.id === commentId ? { ...item, body: body.trim(), updatedAt: nowIso() } : item,
    )
    notify()
}

// コメントを削除する（コメント投稿者と質問投稿者）。
// 返信だけ残ると意味が通らないので、返信も一緒に消す
export function deleteComment(commentId: string) {
    comments = comments.filter((item) => item.id !== commentId && item.parentId !== commentId)
    notify()
}

/* ==== 表示用 ==== */

// 「たった今 / 5分前 / 3時間前 / 11月20日」に変換する
export function formatRelative(iso: string): string {
    const date = new Date(iso)
    const diffMin = Math.floor((Date.now() - date.getTime()) / 60000)

    if (diffMin < 1) return 'たった今'
    if (diffMin < 60) return `${diffMin}分前`

    const diffHour = Math.floor(diffMin / 60)
    if (diffHour < 24) return `${diffHour}時間前`

    const diffDay = Math.floor(diffHour / 24)
    if (diffDay < 7) return `${diffDay}日前`

    return `${date.getMonth() + 1}月${date.getDate()}日`
}

// 一覧に出す本文の抜粋（改行は空白にして1行にまとめる）
export function excerptOf(body: string): string {
    const flat = body.replace(/\s+/g, ' ').trim()
    return flat.length > EXCERPT_LENGTH ? `${flat.slice(0, EXCERPT_LENGTH)}…` : flat
}
