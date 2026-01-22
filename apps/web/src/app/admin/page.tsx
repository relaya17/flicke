'use client';

import { useState, useEffect } from 'react';
import styles from './admin.module.css';
import type { AdminStats, ModerationQueueItem } from '@flicke/shared-types';

// Mock data for demo purposes
const mockStats: AdminStats = {
  totalUsers: 1234,
  totalFlicks: 5678,
  pendingReports: 23,
  flaggedFlicks: 45,
  newUsersToday: 56,
  newFlicksToday: 89,
};

const mockQueue: ModerationQueueItem[] = [];

export default function AdminPage(): React.JSX.Element {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [queue, setQueue] = useState<ModerationQueueItem[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'moderation' | 'users'>('overview');

  useEffect(() => {
    // In production, fetch from API
    setStats(mockStats);
    setQueue(mockQueue);
  }, []);

  return (
    <div className={styles.container}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h1 className={styles.logo}>🎬 Flicke</h1>
          <span className={styles.adminBadge}>Admin</span>
        </div>
        
        <nav className={styles.nav}>
          <button
            className={`${styles.navItem} ${activeTab === 'overview' ? styles.navItemActive : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            📊 סקירה כללית
          </button>
          <button
            className={`${styles.navItem} ${activeTab === 'moderation' ? styles.navItemActive : ''}`}
            onClick={() => setActiveTab('moderation')}
          >
            🛡️ מודרציה
            {stats && stats.pendingReports > 0 && (
              <span className={styles.badge}>{stats.pendingReports}</span>
            )}
          </button>
          <button
            className={`${styles.navItem} ${activeTab === 'users' ? styles.navItemActive : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 משתמשים
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        {activeTab === 'overview' && stats && (
          <div className={styles.overview}>
            <h2 className={styles.pageTitle}>סקירה כללית</h2>
            
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statIcon}>👥</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{stats.totalUsers.toLocaleString()}</span>
                  <span className={styles.statLabel}>משתמשים</span>
                </div>
                <span className={styles.statChange}>+{stats.newUsersToday} היום</span>
              </div>
              
              <div className={styles.statCard}>
                <span className={styles.statIcon}>🎬</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{stats.totalFlicks.toLocaleString()}</span>
                  <span className={styles.statLabel}>סרטונים</span>
                </div>
                <span className={styles.statChange}>+{stats.newFlicksToday} היום</span>
              </div>
              
              <div className={`${styles.statCard} ${styles.statCardWarning}`}>
                <span className={styles.statIcon}>⚠️</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{stats.pendingReports}</span>
                  <span className={styles.statLabel}>דיווחים ממתינים</span>
                </div>
              </div>
              
              <div className={`${styles.statCard} ${styles.statCardDanger}`}>
                <span className={styles.statIcon}>🚫</span>
                <div className={styles.statInfo}>
                  <span className={styles.statValue}>{stats.flaggedFlicks}</span>
                  <span className={styles.statLabel}>סרטונים מסומנים</span>
                </div>
              </div>
            </div>

            <div className={styles.quickActions}>
              <h3 className={styles.sectionTitle}>פעולות מהירות</h3>
              <div className={styles.actionsGrid}>
                <button className={styles.actionButton}>
                  🔍 בדוק דיווחים חדשים
                </button>
                <button className={styles.actionButton}>
                  ✅ אשר סרטונים ממתינים
                </button>
                <button className={styles.actionButton}>
                  📧 שלח עדכון למשתמשים
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className={styles.moderation}>
            <h2 className={styles.pageTitle}>תור מודרציה</h2>
            
            {queue.length === 0 ? (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>✅</span>
                <h3>אין פריטים בתור</h3>
                <p>כל הדיווחים טופלו. עבודה מצוינת!</p>
              </div>
            ) : (
              <div className={styles.queueList}>
                {queue.map((item) => (
                  <div key={item.flick.id} className={styles.queueItem}>
                    <div className={styles.queueItemVideo}>
                      <video
                        src={item.flick.videoUrl}
                        className={styles.videoPreview}
                      />
                    </div>
                    <div className={styles.queueItemInfo}>
                      <h4>{item.flick.title}</h4>
                      <p>@{item.flick.creator.username}</p>
                      <span className={styles.reportCount}>
                        {item.reportCount} דיווחים
                      </span>
                    </div>
                    <div className={styles.queueItemActions}>
                      <button className={styles.approveButton}>✓ אשר</button>
                      <button className={styles.rejectButton}>✕ דחה</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className={styles.users}>
            <h2 className={styles.pageTitle}>ניהול משתמשים</h2>
            
            <div className={styles.searchBar}>
              <input
                type="text"
                placeholder="חפש משתמש..."
                className={styles.searchInput}
              />
            </div>
            
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>👥</span>
              <h3>חיפוש משתמשים</h3>
              <p>הזן שם משתמש או אימייל לחיפוש</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
