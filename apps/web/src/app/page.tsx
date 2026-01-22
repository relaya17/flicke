import Link from 'next/link';
import styles from './page.module.css';

export default function HomePage(): React.JSX.Element {
  return (
    <main className={styles.main}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.logo}>🎬 Flicke</h1>
          <p className={styles.tagline}>
            פלטפורמת וידאו קצר בטוחה, מוסרית וקהילתית
          </p>
          <p className={styles.description}>
            חלופה בטוחה לטיקטוק עם דגש על מניעת ניצול,
            <br />
            חסימת תכנים פוגעניים וכלים לסיוע נפשי מובנה
          </p>
          
          <div className={styles.ctaButtons}>
            <Link href="/download" className={styles.primaryButton}>
              📱 הורד את האפליקציה
            </Link>
            <Link href="/shop" className={styles.secondaryButton}>
              🛒 לחנות
            </Link>
          </div>
        </div>
        
        <div className={styles.heroVisual}>
          <div className={styles.phoneMockup}>
            <div className={styles.phoneScreen}>
              <div className={styles.videoPlaceholder}>
                <span className={styles.playIcon}>▶️</span>
              </div>
              <div className={styles.safeSpaceButton}>💚</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>למה Flicke?</h2>
        
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <span className={styles.featureIcon}>🛡️</span>
            <h3 className={styles.featureTitle}>בטיחות מובנית</h3>
            <p className={styles.featureDescription}>
              כל תוכן עובר בדיקה לפני פרסום. מערכת דיווחים אוטומטית ובדיקה אנושית.
            </p>
          </div>
          
          <div className={styles.featureCard}>
            <span className={styles.featureIcon}>💚</span>
            <h3 className={styles.featureTitle}>מרחב בטוח (SafeSpace)</h3>
            <p className={styles.featureDescription}>
              גישה מהירה לקווי עזרה, תמיכה נפשית ומשאבי סיוע בכל רגע.
            </p>
          </div>
          
          <div className={styles.featureCard}>
            <span className={styles.featureIcon}>⏰</span>
            <h3 className={styles.featureTitle}>צפייה מודעת</h3>
            <p className={styles.featureDescription}>
              מעקב זמן צפייה ותזכורות הפסקה לבריאות נפשית טובה יותר.
            </p>
          </div>
          
          <div className={styles.featureCard}>
            <span className={styles.featureIcon}>💜</span>
            <h3 className={styles.featureTitle}>קהילה חיובית</h3>
            <p className={styles.featureDescription}>
              "פרגון" במקום לייק - עידוד הערכה אמיתית לתוכן איכותי.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className={styles.categories}>
        <h2 className={styles.sectionTitle}>קטגוריות תוכן</h2>
        
        <div className={styles.categoriesGrid}>
          <div className={styles.categoryCard} style={{ borderColor: '#FF9500' }}>
            <span className={styles.categoryIcon}>🍕</span>
            <span className={styles.categoryLabel}>אוכל</span>
          </div>
          <div className={styles.categoryCard} style={{ borderColor: '#FF2D55' }}>
            <span className={styles.categoryIcon}>👶</span>
            <span className={styles.categoryLabel}>ילדים</span>
          </div>
          <div className={styles.categoryCard} style={{ borderColor: '#5856D6' }}>
            <span className={styles.categoryIcon}>👨‍👩‍👧</span>
            <span className={styles.categoryLabel}>משפחה</span>
          </div>
          <div className={styles.categoryCard} style={{ borderColor: '#FF375F' }}>
            <span className={styles.categoryIcon}>🏳️‍🌈</span>
            <span className={styles.categoryLabel}>גאווה</span>
          </div>
          <div className={styles.categoryCard} style={{ borderColor: '#00FF88' }}>
            <span className={styles.categoryIcon}>💚</span>
            <span className={styles.categoryLabel}>עזרה</span>
          </div>
          <div className={styles.categoryCard} style={{ borderColor: '#007AFF' }}>
            <span className={styles.categoryIcon}>✨</span>
            <span className={styles.categoryLabel}>כללי</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <span className={styles.footerLogo}>🎬 Flicke</span>
            <p className={styles.footerTagline}>פלטפורמה בטוחה לכולם</p>
          </div>
          
          <div className={styles.footerLinks}>
            <Link href="/about">אודות</Link>
            <Link href="/privacy">פרטיות</Link>
            <Link href="/terms">תנאי שימוש</Link>
            <Link href="/contact">צור קשר</Link>
          </div>
          
          <div className={styles.footerCopyright}>
            <p>© 2026 Flicke. כל הזכויות שמורות.</p>
            <p>💜 נבנה עם אהבה</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
