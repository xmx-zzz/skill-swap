import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
// 一覧・詳細と同じメンバーデータを使う
import { useMe, useMembers } from "../lib/skillswap";
// 頭文字アイコン（一覧・詳細と同じ見た目に揃える）
import { initialOf } from "../lib/avatar";
import "./Home.css";

// ========================================
// データ型
// ========================================

// 人気スキル
type Skill = {
    id: number;
    name: string;
    icon: string;
};

// お知らせ
type Notification = {
    id: number;
    title: string;
    date: string;
    type: string;
};

// ========================================
// 仮データ
// ※後からSupabaseのデータに差し替える
// ========================================

// 人気スキルの仮データ
const popularSkills: Skill[] = [
    {
        id: 1,
        name: "Illustrator",
        icon: "logos:adobe-illustrator",
    },
    {
        id: 2,
        name: "Photoshop",
        icon: "logos:adobe-photoshop",
    },
    {
        id: 3,
        name: "Figma",
        icon: "logos:figma",
    },
    {
        id: 4,
        name: "HTML/CSS",
        icon: "material-symbols:code",
    },
    {
        id: 5,
        name: "React",
        icon: "logos:react",
    },
    {
        id: 6,
        name: "プログラミング",
        icon: "reicon:programming-arrow-filled",
    },
];

// お知らせの仮データ
const notifications: Notification[] = [
    {
        id: 1,
        title: "新しいスキルが登録されました",
        date: "2026/11/01",
        type: "スキル",
    },
    {
        id: 2,
        title: "交換申請の進捗が更新されました",
        date: "2026/10/31",
        type: "申請",
    },
    {
        id: 3,
        title: "新しいメンバーが参加しました",
        date: "2026/10/30",
        type: "メンバー",
    },
];

// ========================================
// ホーム画面
// ========================================

function Home() {
    // 全メンバーを読む。読み込み中・失敗のときは空配列にして map を安全にする
    const { state } = useMembers();
    const me = useMe();
    const members = state.status === "success" ? state.data : [];

    // 自分を除いた3人をマッチユーザーとして出す
    const recommendedUsers = members
        .filter((member) => member.id !== me.id)
        .slice(0, 3);

    return (
        <main className="home">

            {/* ヒーローセクション */}
            <section className="hero-section">
                <h1>
                    スキルを交換して
                    <br />
                    もっと広がる。
                </h1>

                <Link to="/search" className="hero-button">
                    スキルを探す
                    <Icon icon="material-symbols:chevron-right" width="24" />
                </Link>
            </section>

            {/* 人気スキル・お知らせ */}
            <div className="home-middle">

                {/* 人気スキル */}
                <section className="popular-skills-section">

                    <div className="section-heading">
                        <h2>人気のスキル</h2>

                        <Link to="/search" className="more-button">
                            もっと見る
                            <Icon icon="material-symbols:chevron-right" width="22" />
                        </Link>
                    </div>

                    <div className="popular-skills-list">
                        {popularSkills.map((skill) => (
                            <Link
                                to={`/search?q=${encodeURIComponent(skill.name)}`}
                                className="popular-skill-card"
                                key={skill.id}
                            >
                                <Icon
                                    icon={skill.icon}
                                    width={skill.name === "プログラミング" ? "24" : "30"}
                                    height={skill.name === "プログラミング" ? "24" : "30"}
                                    className="popular-skill-icon"
                                />

                                <span>{skill.name}</span>
                            </Link>
                        ))}
                    </div>

                </section>

                {/* お知らせ */}
                <section className="notifications-section">

                    <div className="notification-heading">
                        <div className="notification-title">
                            <Icon icon="akar-icons:bell" width="34" height="34" />
                            <h2>お知らせ</h2>
                        </div>

                        <Link to="/notice" className="more-button">
                            もっと見る
                            <Icon icon="material-symbols:chevron-right" width="22" />
                        </Link>
                    </div>

                    <div className="notification-list">
                        {notifications.map((notification) => (
                            <div
                                className="notification-item"
                                key={notification.id}
                            >
                                <span className="notification-date">
                                    {notification.date.slice(5).replace("/", "/")}
                                </span>

                                <p>{notification.title}</p>
                            </div>
                        ))}
                    </div>

                </section>

            </div>

            {/* マッチユーザー */}
            <section className="recommended-section">

                <div className="section-heading">
                    <h2>マッチユーザー</h2>

                    <Link to="/members" className="more-button">
                        もっと見る
                        <Icon icon="material-symbols:chevron-right" width="22" />
                    </Link>
                </div>

                <div className="user-card-list">
                    {recommendedUsers.map((user) => (
                        <article className="user-card" key={user.id}>

                            <div className="user-avatar">
                                {initialOf(user.displayName)}
                            </div>

                            <h3>{user.displayName}</h3>

                            <div className="user-skill-tags">
                                {user.teaches.slice(0, 2).map((skill) => (
                                    <span key={skill.id}>{skill.name}</span>
                                ))}
                            </div>

                            <p>{user.bio}</p>

                            {/* 個人詳細（/members/:id）へ。IDはメンバー一覧と同じUUID */}
                            <Link to={`/members/${user.id}`} className="detail-button">
                                プロフィールを見る
                            </Link>

                        </article>
                    ))}
                </div>

                <Link to="/members" className="members-button">
                    ユーザー一覧
                    <Icon icon="material-symbols:chevron-right" width="24" />
                </Link>

            </section>

        </main>
    );
}

export default Home;
