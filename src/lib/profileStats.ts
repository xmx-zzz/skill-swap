// プロフィール画面の「マッチユーザー」「登録したスキル」「交換したスキル」を数える。
import type { Application } from './applications'
import type { Profile } from './profile'
import type { Member } from './skillswap'

// スキル名を比べやすい形にする(大文字・小文字、前後の空白の違いを無視する)
const toKey = (name: string) => name.trim().toLowerCase()

// 2つのスキル名のリストに、共通のスキルがあるか
function hasOverlap(a: string[], b: string[]): boolean {
    const keys = new Set(a.map(toKey))
    return b.some((name) => keys.has(toKey(name)))
}

// マッチユーザー: お互いに教え合える(相互マッチの)人の数
//   自分が教えられるスキルを、相手が学びたい  かつ  相手が教えられるスキルを、自分が学びたい
export function countMatchedMembers(profile: Profile, members: Member[]): number {
    return members.filter(
        (member) =>
            hasOverlap(profile.teaches, member.learns.map((skill) => skill.name)) &&
            hasOverlap(profile.learns, member.teaches.map((skill) => skill.name)),
    ).length
}

// 登録したスキル: 教えられるスキル + 交換したいスキル
export function countRegisteredSkills(profile: Profile): number {
    return profile.teaches.length + profile.learns.length
}

// 交換したスキル: 成立した交換の数
export function countCompletedExchanges(applications: Application[]): number {
    return applications.filter((application) => application.status === 'completed').length
}