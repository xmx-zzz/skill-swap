// プロフィール画面(登録後の表示)
import { useEffect, useState } from 'react'
import { Icon } from '@iconify/react'
import { Link } from 'react-router-dom'
import { loadApplications } from '../lib/applications'
import { EMPTY_PROFILE, loadProfile } from '../lib/profile'
import type { Profile as ProfileData } from '../lib/profile'
import { countCompletedExchanges, countMatchedMembers, countRegisteredSkills } from '../lib/profileStats'
import { useMembers } from '../lib/skillswap'
import './Profile.css'

// プロフィール画像が無いときの、人型のアイコン
function DefaultAvatar() {
    return (
        <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
            <circle cx="12" cy="12" r="12" fill="currentColor" />
            <circle cx="12" cy="9.5" r="4" fill="#fff" />
            <path d="M3.5 19.8C5 15.5 8.2 14 12 14s7 1.5 8.5 5.8A12 12 0 0 1 12 24a12 12 0 0 1-8.5-4.2Z" fill="#fff" />
        </svg>
    )
}

export default function Profile() {
    const [profile, setProfile] = useState<ProfileData>(EMPTY_PROFILE)
    const [exchangeCount, setExchangeCount] = useState(0)
    const [loading, setLoading] = useState(true)
    // メンバー一覧(マッチユーザーの数に使う)
    const { state: membersState } = useMembers()
    const members = membersState.status === 'success' ? membersState.data : []

    // 画面が表示されたときに、1回だけ読み込む(プロフィールと、申請の一覧を同時に)
    useEffect(() => {
        async function load() {
            const [saved, applications] = await Promise.all([loadProfile(), loadApplications()])
            setProfile(saved)
            setExchangeCount(countCompletedExchanges(applications))
            setLoading(false)
        }
        load()
    }, [])

    if (loading) return <p className="profile__message">読み込み中...</p>

    const isEmpty =
        !profile.username &&
        profile.age === null &&
        !profile.prefecture &&
        !profile.description &&
        !profile.avatar &&
        profile.teaches.length === 0 &&
        profile.learns.length === 0

    // 「21歳 | 大阪府」(どちらかだけのときは、あるほうだけ出す)
    const meta = [profile.age === null ? '' : `${profile.age}歳`, profile.prefecture].filter(Boolean).join(' | ')

    const stats = [
        { key: 'match', label: 'マッチユーザー', value: countMatchedMembers(profile, members), icon: 'mdi:account' },
        { key: 'skills', label: '登録したスキル', value: countRegisteredSkills(profile), icon: 'carbon:skill-level-advanced' },
        { key: 'exchange', label: '交換したスキル', value: exchangeCount, icon: 'carbon:skill-level-advanced' },
    ]

    return (
        <main className="profile">
            <header className="profile__head">
                <h1 className="profile__title">プロフィール</h1>
                <p className="profile__lead">あなたのプロフィール情報を確認できます。</p>
            </header>

            <section className="profile__card">
                <div className="profile__avatar">
                    {profile.avatar ? (
                        <img className="profile__avatar-img" src={profile.avatar} alt="プロフィール画像" />
                    ) : (
                        <DefaultAvatar />
                    )}
                </div>

                <div className="profile__body">
                    {isEmpty ? (
                        <>
                            <p className="profile__text">まだプロフィールが登録されていません。</p>
                            <div className="profile__name-row">
                                <Link className="profile__edit" to="/profile/edit">
                                    プロフィールを登録する
                                </Link>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="profile__name-row">
                                <h2 className="profile__name">{profile.username || '名前未設定'}</h2>
                                <Link className="profile__edit" to="/profile/edit">
                                    編集する
                                </Link>
                            </div>

                            {meta && <p className="profile__meta">{meta}</p>}
                            {profile.description && <p className="profile__text">{profile.description}</p>}

                            {profile.teaches.length > 0 && (
                                <ul className="profile__skills" aria-label="教えられるスキル">
                                    {profile.teaches.map((skill) => (
                                        <li key={skill} className="profile__skill">
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    )}
                </div>
            </section>

            <ul className="profile__stats">
                {stats.map(({ key, label, value, icon }) => (
                    <li key={key} className="profile__stat">
                        <Icon icon={icon} width="56" height="56" aria-hidden="true" />
                        <div className="profile__stat-card">
                            <p className="profile__stat-label">{label}</p>
                            <p className="profile__stat-value">{value}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </main>
    )
}