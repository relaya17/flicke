import Link from 'next/link';
import styles from './shop.module.css';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: string;
  popular?: boolean;
}

const products: Product[] = [
  {
    id: 'creator-badge',
    name: 'תג יוצר',
    description: 'קבל תג יוצר מאומת ליד השם שלך',
    price: 29.99,
    icon: '🎬',
    popular: true,
  },
  {
    id: 'boost-pack',
    name: 'חבילת חשיפה',
    description: 'הגבר את החשיפה של הסרטונים שלך למשך שבוע',
    price: 19.99,
    icon: '🚀',
  },
  {
    id: 'gift-pack-small',
    name: 'חבילת מתנות קטנה',
    description: '100 מטבעות לשלוח מתנות ליוצרים',
    price: 9.99,
    icon: '🎁',
  },
  {
    id: 'gift-pack-large',
    name: 'חבילת מתנות גדולה',
    description: '500 מטבעות + 50 בונוס',
    price: 39.99,
    icon: '💎',
    popular: true,
  },
  {
    id: 'premium-month',
    name: 'פרימיום חודשי',
    description: 'ללא פרסומות + פיצ\'רים בלעדיים',
    price: 14.99,
    icon: '⭐',
  },
  {
    id: 'premium-year',
    name: 'פרימיום שנתי',
    description: 'חסכון של 40% + מתנה מיוחדת',
    price: 99.99,
    icon: '👑',
    popular: true,
  },
];

export default function ShopPage(): React.JSX.Element {
  return (
    <div className={styles.container}>
      {/* Header */}
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          🎬 Flicke
        </Link>
        <h1 className={styles.pageTitle}>🛒 החנות</h1>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <h2>תמכו ביוצרים, שדרגו את החוויה</h2>
        <p>
          כל הרכישות תורמות ישירות לתחזוקת הפלטפורמה הבטוחה שלנו
          ולתמיכה ביוצרי תוכן איכותי
        </p>
      </section>

      {/* Products Grid */}
      <section className={styles.productsSection}>
        <div className={styles.productsGrid}>
          {products.map((product) => (
            <div key={product.id} className={styles.productCard}>
              {product.popular && (
                <span className={styles.popularBadge}>פופולרי</span>
              )}
              <span className={styles.productIcon}>{product.icon}</span>
              <h3 className={styles.productName}>{product.name}</h3>
              <p className={styles.productDescription}>{product.description}</p>
              <div className={styles.productFooter}>
                <span className={styles.productPrice}>
                  ₪{product.price.toFixed(2)}
                </span>
                <button className={styles.buyButton}>רכישה</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Support Section */}
      <section className={styles.supportSection}>
        <div className={styles.supportCard}>
          <span className={styles.supportIcon}>💚</span>
          <div className={styles.supportContent}>
            <h3>תרומה לקהילה</h3>
            <p>
              חלק מההכנסות מופנה לתמיכה בקווי סיוע נפשי ובמשאבי עזרה לקהילה
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>
          כל התשלומים מאובטחים 🔒
          <br />
          מופעל על ידי Stripe
        </p>
        <div className={styles.footerLinks}>
          <Link href="/terms">תנאי שימוש</Link>
          <Link href="/refund">מדיניות החזרים</Link>
          <Link href="/contact">צור קשר</Link>
        </div>
      </footer>
    </div>
  );
}
