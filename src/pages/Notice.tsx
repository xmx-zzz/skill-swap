import { useState } from "react";
import { Icon } from "@iconify/react";
import "./Notice.css";

type Notification = {
  id: number;
  title: string;
  message: string;
  date: string;
  time: string;
  category: "application" | "chat";
  isRead: boolean;
};

// お知らせの仮データ
const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "新しいメンバーから申請が届きました。",
    message: "メンバーの申請を確認してみましょう。",
    date: "2026-12-14",
    time: "10分前",
    category: "application",
    isRead: false,
  },
  {
    id: 2,
    title: "新しいメッセージが届きました。",
    message: "チャットから内容を確認できます。",
    date: "2026-12-14",
    time: "30分前",
    category: "chat",
    isRead: false,
  },
  {
    id: 3,
    title: "新しいメッセージが届きました。",
    message: "チャットから内容を確認できます。",
    date: "2026-12-14",
    time: "1時間前",
    category: "chat",
    isRead: false,
  },
  {
    id: 4,
    title: "新しいメンバーから申請が届きました。",
    message: "メンバーの申請を確認してみましょう。",
    date: "2026-12-13",
    time: "",
    category: "application",
    isRead: true,
  },
  {
    id: 5,
    title: "新しいメッセージが届きました。",
    message: "チャットから内容を確認できます。",
    date: "2026-12-13",
    time: "",
    category: "chat",
    isRead: true,
  },
];

type Tab = "all" | "unread";

// 日付ラベルを返す
function getDateLabel(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const target = new Date(`${date}T00:00:00`);

  if (target.getTime() === today.getTime()) {
    return "今日";
  }

  if (target.getTime() === yesterday.getTime()) {
    return "昨日";
  }

  return `${target.getMonth() + 1}月${target.getDate()}日`;
}

// お知らせ画面
function Notifications() {
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

  const [tab, setTab] = useState<Tab>("all");

  // 未読数
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  // タブに合わせて表示するお知らせを絞り込む
  const visibleNotifications = notifications.filter((item) => {
    if (tab === "unread") {
      return !item.isRead;
    }

    return true;
  });

  // 日付ごとにグループ分け
  const groupedNotifications = visibleNotifications.reduce<
    Record<string, Notification[]>
  >((groups, item) => {
    const label = getDateLabel(item.date);

    if (!groups[label]) {
      groups[label] = [];
    }

    groups[label].push(item);

    return groups;
  }, {});

  // お知らせをクリックしたときの処理
  const handleSelect = (id: number) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
    );
  };

  return (
    // MainLayout 側に <main> があるので、ここは div にする
    <div className="notice-page">
      {/* ヘッダー */}
      <header className="notice-header">
        <h1>お知らせ</h1>
        <p>最新の通知を確認できます。</p>
      </header>

      {/* タブ */}
      <div className="notice-tabs">
        <button
          type="button"
          className={tab === "all" ? "active" : ""}
          onClick={() => setTab("all")}
        >
          すべて
        </button>

        <button
          type="button"
          className={tab === "unread" ? "active" : ""}
          onClick={() => setTab("unread")}
        >
          未読
          {unreadCount > 0 && <span className="unread-count">{unreadCount}</span>}
        </button>
      </div>

      {/* お知らせ一覧 */}
      <div className="notice-list">
        {Object.entries(groupedNotifications).map(([dateLabel, items]) => (
          <section className="notice-group" key={dateLabel}>
            <h2>{dateLabel}</h2>

            <ul className="notice-items">
              {items.map((notification) => (
                <li key={notification.id}>
                  <button
                    type="button"
                    className={`notice-item ${
                      !notification.isRead ? "unread" : ""
                    }`}
                    onClick={() => handleSelect(notification.id)}
                  >
                    {/* アイコン */}
                    <span className="notice-icon">
                      {notification.category === "application" ? (
                        <Icon icon="mdi:account-check" width="40" height="40" />
                      ) : (
                        <Icon
                          icon="mdi:message-processing-outline"
                          width="36"
                          height="36"
                        />
                      )}
                    </span>

                    {/* お知らせ内容 */}
                    <span className="notice-text">
                      <span className="notice-title">
                        {notification.title}
                      </span>
                      <span className="notice-message">
                        {notification.message}
                      </span>
                    </span>

                    {/* 時間と未読マーク */}
                    <span className="notice-right">
                      {notification.time && (
                        <span className="notice-time">
                          {notification.time}
                        </span>
                      )}
                      {!notification.isRead && <span className="unread-dot" />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {visibleNotifications.length === 0 && (
          <p className="notice-empty">未読のお知らせはありません。</p>
        )}
      </div>
    </div>
  );
}

export default Notifications;