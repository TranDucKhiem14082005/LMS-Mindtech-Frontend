import Link from 'next/link';
import { Brain, Code, HeartHandshake, Lightbulb } from 'lucide-react';
import styles from '../../components/page.module.css';
import { Picture } from '../../components/picture.jsx';
import { Band, IconCard, TrialCta } from '../../components/sections.jsx';

export const metadata = { title: 'Giới thiệu', description: 'Câu chuyện thành lập và giá trị mà MindTech theo đuổi.' };

const VALUES = [[Brain, 'Tư duy'], [Code, 'Thực hành'], [Lightbulb, 'Sáng tạo'], [HeartHandshake, 'Đồng hành']];

export default function AboutPage() {
  return (
    <>
      <section className={styles.band}>
        <div className={styles.inner}>
          <div className={styles.head}>
            <h1 className={styles.pageTitle}>Về MindTech</h1>
            <p className={styles.lead}>Khơi nguồn tư duy - Kiến tạo tương lai</p>
          </div>
          <Picture name="about" className={styles.banner} eager />
          <div className={`${styles.actions} ${styles.centered}`}>
            <Link href="/lo-trinh" className={`${styles.button} ${styles.primary}`}>Xem lộ trình học</Link>
            <Link href="/lien-he" className={styles.button}>Liên hệ MindTech</Link>
          </div>
        </div>
      </section>
      <Band id="cau-chuyen" tone="tinted" title="Câu chuyện thành lập MindTech" lead="Từ tình bạn tuổi thơ đến hành trình mở ra tương lai cho trẻ em.">
        <div className={styles.story}>
          <p><strong>MindTech không bắt đầu từ một ý tưởng thật lớn lao.</strong> MindTech bắt đầu từ một nhóm bạn đã cùng nhau lớn lên từ những năm tiểu học, cùng đi qua những ngày thơ ấu rất đỗi bình thường: những buổi tan trường, những trò chơi dân gian, những lần vui buồn, giận hờn rồi lại làm hòa.</p>
          <p>Ngày ấy, công nghệ là một điều gì đó rất xa lạ. Tuổi thơ của chúng tôi không có robot, không có lập trình, không có trí tuệ nhân tạo; chỉ có những trò chơi giản dị, sự tò mò tự nhiên và những ước mơ rất trong trẻo.</p>
          <p>Rồi mỗi người đi một con đường, trưởng thành theo cách riêng của mình. Nhưng trong lòng chúng tôi vẫn luôn có một điều được ấp ủ từ rất lâu: <strong>cùng nhau làm giáo dục.</strong></p>
          <p>Chúng tôi muốn tạo nên một nơi mà trẻ em không chỉ đến để học công nghệ, mà còn được khám phá, được thử, được sai, được cười, được lớn lên cùng bạn bè.</p>
          <p className={styles.quote}>MindTech ra đời từ tình bạn, từ ký ức tuổi thơ và từ niềm tin rằng mỗi đứa trẻ đều xứng đáng có một nơi để khám phá tương lai theo cách vui vẻ, tự tin và nhân văn.</p>
        </div>
      </Band>
      <Band id="gia-tri" title="Giá trị mà MindTech theo đuổi">
        <ul className={styles.fourColumns}>
          {VALUES.map(([icon, title]) => <IconCard key={title} icon={icon} title={title} />)}
        </ul>
      </Band>
      <TrialCta />
    </>
  );
}
