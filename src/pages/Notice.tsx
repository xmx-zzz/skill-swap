import { useState } from "react";
import "./Notifications.css";

// お知らせ画面のデータ型
type Notification = {
    id: number;
    title: string;
    message: string;
    date: string;
    category: string;
    isRead: boolean;
  };

  // お知らせの仮データ
  const initialNotifications: Notification[] = [
    {
        id: 1,
        title: "新しいスキルが登録されました",
        message: "新しいスキルが登録されました。ぜひ確認してみましょう！",
        date:"2026/11/09",
        category: "スキル",
        isRead: false,
    },
    {
        id: 2,
        title: "交換申請の進捗が更新されました",
        message: "あなたの交換申請の進捗が更されました。",
        date: "2026/11/08",
        category: "申請",
        isRead: false,
    },
    {
        id: 3,
        title: "新しいメンバーが参加しました",
        message: "新しいメンバーがSkill Swapに参加しました。",
        date: "2026/11/08",
        category: "メンバー",
        isRead: true,
    },
  ];

  //お知らせ画面
  function Notifications() {

    //お知らせ一覧を管理する
    const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);

    //選択されたお知らせを管理する
    const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);

    //お知らせをクリックした時の処理
    const handleSelect = (notification: Notification) => {

        //クリックしたお知らせを既読にする
        setNotifications((prev) =>
          prev.map((item) =>
            item.id === notification.id
              ? { ...item, isRead: true }
              : item
          )
        );

        //選択したお知らせを表示する
        setSelectedNotification(notification);
      };

      //すべてを既読にする処理
      const handleReadAll = () => {
        setNotifications((prev) =>
          prev.map((item) => ({
            ...item,
            isRead: true,
          }))
        );
      };

      return (
        <main className="notifications-page">

          <div className="notifications-header">
            <div>
              <h1>お知らせ</h1>
              <p>最新のお知らせを確認できます。</p>
            </div>

            <button onClick={handleReadAll}>
                すべて既読にする
            </button>
          </div>

          <div className="notifications-content">

            {/* お知らせ一覧 */}
            <section className="notifications-list">

                {notifications.map((notification) => (
                    
                    <button
                      key={notification.id}
                      className={`notification-item ${
                        selectedNotification?.id === notification.id
                          ? "selected"
                          : ""
                      }`}
                      onClick={() => handleSelect(notification)}
                    >

                      <div className="notification-item-top">
                      
                        <span className="notification-category">
                          {notification.category}
                        </span>

                        {!notification.isRead && (
                          <span className="unread-label">
                          未読
                          </span>
                        )}

                      </div>

                      <h3>{notification.title}</h3>

                      <p>{notification.date}</p>

                    </button>

                ))}

            </section>

            {/* お知らせ詳細 */}
            <section className="notification-detail">
              
              {selectedNotification ? (

                <>

                  <span className="notification-category">
                    {selectedNotification.category}
                  </span>

                  <h2>{selectedNotification.title}</h2>

                  <p>{selectedNotification.date}</p>

                  <div className="notification-message">
                    {selectedNotification.message}
                  </div>
                </>

              ) : (

                <p className="detail-placeholder">
                お知らせを選択してください。
                </p>

              )}

            </section>

          </div>

        </main>
      );
  }

  export default Notifications;