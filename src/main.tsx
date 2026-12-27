import { FormEvent, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { poses, Cat } from './data/poses';
import { gallery } from './data/gallery';
import Figure from './Figure';
import SchedulePdfViewer from './SchedulePdfViewer';
import './style.css';

const nav = [
  ['about', 'Our story'],
  ['instructors', 'Instructors'],
  ['schedule', 'Schedule'],
  ['types', 'Yoga styles'],
  ['pricing', 'Classes & fees'],
  ['poses', 'Pose guide'],
  ['gallery', 'Gallery'],
  ['contact', 'Contact'],
];
const types = [
  ['Hatha', 'A steady practice combining postures, breathing and mindful movement.'],
  ['Vinyasa', 'Flowing sequences that connect movement with breath.'],
  ['Iyengar', 'A considered approach to alignment, with props where helpful.'],
  ['Ashtanga', 'A structured, energetic practice for a consistent routine.'],
  ['Yin', 'Quiet, floor-based postures held gently for longer.'],
  ['Restorative', 'Supported postures designed to invite rest and ease.'],
];
const geo = '13.014028,80.246556';
const latitude = 13.014028;
const longitude = 80.246556;
const whatsappNumber = '918754513113';
const studioEmail = 'gomathilaren123@gmail.com';
const schedules = {
  English: '/schedule/Arivukadal%20Yoga%20-%20English%20Schedule.pdf',
  Tamil: '/schedule/Arivukadal%20Yoga%20-%20Tamil%20Schedule.pdf',
};
const instructors = [
  { name: 'RRaghuraman', image: '/images/instructor/in1.jpeg' },
  { name: 'Pa Srri Gomathi', image: '/images/instructor/in2.jpeg' },
  { name: 'VS Ranjith Surya', image: '/images/instructor/in3.jpeg' },
];

function App() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Cat | 'All'>('All');
  const [scheduleLanguage, setScheduleLanguage] = useState<keyof typeof schedules>('English');
  const [enquiry, setEnquiry] = useState<{ whatsapp: string; email: string } | null>(null);
  const filteredPoses = poses.filter((pose) => filter === 'All' || pose.cats.includes(filter));

  function submitEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();
    const text = `Yoga enquiry from ${name}\nEmail: ${email}\n\n${message}`;
    const whatsapp = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    const subject = encodeURIComponent(`Yoga enquiry from ${name}`);
    const body = encodeURIComponent(`${text}\n\nPlease reply to: ${email}`);
    const emailDraft = `mailto:${studioEmail}?subject=${subject}&body=${body}`;

    setEnquiry({ whatsapp, email: emailDraft });
    window.open(whatsapp, '_blank', 'noopener,noreferrer');
    window.open(emailDraft, '_blank');
  }

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Arivukkadal Yoga home">
          <img src="/images/logo/YOGA%20LOGO.jpeg" alt="" />
          <span>ARIVUKKADAL YOGA <small>KOTTUR, CHENNAI</small></span>
        </a>
        <button className="menu" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="nav" className={open ? 'open' : ''} aria-label="Main navigation">
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <a className="nav-cta" href="#contact" onClick={() => setOpen(false)}>Enquire now</a>
        </nav>
      </header>

      <main id="main">
        <section id="home" className="hero">
          <div className="hero-copy">
            <span className="eyebrow">A welcoming yoga space in Kottur</span>
            <h1 lang="ta">வாழ்க வையகம்<br /><em>வாழ்க வளமுடன்</em></h1>
            <p>Move with care, breathe with intention, and make space for a steadier mind at Arivukkadal Yoga.</p>
            <div className="hero-actions">
              <a className="btn" href="#contact">Ask about a class <span aria-hidden="true">→</span></a>
              <a className="text-link" href="#about">Get to know us</a>
              <a className="text-link" href="#schedule">View class schedule <span aria-hidden="true">→</span></a>
            </div>
            <div className="hero-note"><span className="dot" /> Kottur, Chennai</div>
          </div>
          <div className="hero-photos">
            <img src="/images/hero/hero2.jpeg" alt="A view of Arivukkadal Yoga" />
            <img src="/images/hero/hero1.jpeg" alt="Yoga practice at Arivukkadal Yoga" />
          </div>
        </section>

        <section id="instructors" className="instructors-section">
          <div className="section-heading centered">
            <span className="eyebrow">Meet your guides</span>
            <h2>Our <em>instructors.</em></h2>
            <p>Get to know the people who welcome you to practice at Arivukkadal Yoga.</p>
          </div>
          <div className="instructor-grid">
            {instructors.map((instructor) => (
              <article className="instructor-card" key={instructor.name}>
                <img src={instructor.image} alt={instructor.name} loading="lazy" />
                <h3>{instructor.name}</h3>
              </article>
            ))}
          </div>
        </section>

        <section id="schedule" className="schedule-section">
          <div className="section-heading centered">
            <span className="eyebrow">Plan your visit</span>
            <h2>Class <em>schedule.</em></h2>
            <p>Choose English or Tamil to view the class schedule.</p>
          </div>
          <div className="schedule-viewer">
            <div className="schedule-language" role="group" aria-label="Choose schedule language">
              {(['English', 'Tamil'] as const).map((language) => (
                <button
                  key={language}
                  type="button"
                  aria-pressed={scheduleLanguage === language}
                  onClick={() => setScheduleLanguage(language)}
                >
                  {language === 'Tamil' ? 'தமிழ்' : 'English'}
                </button>
              ))}
            </div>
            <p className="schedule-viewer-note">
              {scheduleLanguage === 'Tamil'
                ? 'அட்டவணையைப் பெரிதாகத் திறந்து பார்க்கவும்.'
                : 'Open the schedule in a larger, scrollable view.'}
            </p>
            <SchedulePdfViewer
              key={scheduleLanguage}
              language={scheduleLanguage}
              url={schedules[scheduleLanguage]}
            />
          </div>
        </section>

        <section id="about" className="about-section">
          <div className="section-heading">
            <span className="eyebrow">A little about us</span>
            <h2>Yoga for real life,<br /><em>at your own pace.</em></h2>
          </div>
          <div className="about-copy">
            <p>At Arivukkadal Yoga, we believe practice is about awareness, not forcing a shape. Posture, breath and attention come together to help you build a thoughtful, steady routine.</p>
            <p>Our Kottur space welcomes curious beginners and returning practitioners alike. Come as you are, move with care, and let your practice grow one day at a time.</p>
            <a className="text-link" href="#contact">Come say hello <span aria-hidden="true">→</span></a>
          </div>
          <div className="about-photos">
            <img className="about-photo-main" src="/images/gallery/i2.jpeg" alt="A moment from yoga practice at the studio" loading="lazy" />
            <img className="about-photo-overlap" src="/images/gallery/i7.jpeg" alt="Yoga practitioners sharing a studio session" loading="lazy" />
            <span className="photo-stamp">Breathe<br />and begin</span>
          </div>
        </section>

        <section id="types" className="styles-section">
          <div className="section-heading centered">
            <span className="eyebrow">Explore your practice</span>
            <h2>Different paths, <em>one mindful you.</em></h2>
            <p>Every body and every day is different. Ask us which style may be a good fit for you.</p>
          </div>
          <div className="style-grid">
            {types.map(([name, description], index) => (
              <article className="style-card" key={name}>
                <span className="style-number">0{index + 1}</span>
                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className="pricing-section">
          <div className="pricing-intro">
            <span className="eyebrow">Make space for yourself</span>
            <h2>Classes that meet you <em>where you are.</em></h2>
            <p>We’ll help you find a class and pace that feels right. Get in touch for current schedules, availability and fees.</p>
            <a className="btn btn-light" href="#contact">Ask for class details <span aria-hidden="true">→</span></a>
          </div>
          <div className="pricing-options">
            <article><span className="option-mark">01</span><div><h3>New to yoga?</h3><p>Tell us you’re a beginner and we’ll help you choose a comfortable starting point.</p></div><b>Ask for a fee</b></article>
            <article><span className="option-mark">02</span><div><h3>Build a routine</h3><p>Ask about regular practice options and the current class schedule.</p></div><b>Ask for a fee</b></article>
            <article><span className="option-mark">03</span><div><h3>Finding your style?</h3><p>Share what you’re looking for and we’ll talk through suitable practice styles.</p></div><b>Ask for a fee</b></article>
            <p className="fee-note">Pricing and class availability may change. Contact us for the latest details before visiting.</p>
          </div>
        </section>

        <section id="poses" className="poses-section">
          <div className="section-heading">
            <span className="eyebrow">A mindful reference</span>
            <h2>Explore the <em>pose guide.</em></h2>
            <p>Learn about common yoga postures with simple illustrations, alignment notes and cautions.</p>
          </div>
          <p className="safety-note">General education, not medical advice. If you are pregnant, injured or have a health condition, ask a qualified health professional before practising. Stop if you feel pain.</p>
          <div className="filters" role="group" aria-label="Filter poses">
            {(['All', 'Standing', 'Seated', 'Balancing', 'Backbend', 'Relaxation'] as const).map((category) => (
              <button key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>
            ))}
          </div>
          <div className="pose-grid">
            {filteredPoses.map((pose) => (
              <article className="pose-card" key={pose.id}>
                <div className="art"><Figure id={pose.id} label={`Illustration of ${pose.english}`} /></div>
                <h3>{pose.sanskrit}</h3>
                <p className="english-name">{pose.english}, {pose.level.toLowerCase()}</p>
                <p>{pose.how}</p>
                <details>
                  <summary>Benefits, alignment and care</summary>
                  <ul>{pose.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
                  <p><b>Alignment:</b> {pose.align}</p>
                  <p><b>Caution:</b> {pose.caution}</p>
                </details>
              </article>
            ))}
          </div>
        </section>

        <section id="gallery" className="gallery-section">
          <div className="section-heading centered">
            <span className="eyebrow">A glimpse of our practice</span>
            <h2>Our space, <em>our community.</em></h2>
            <p>Small moments from the Arivukkadal Yoga community.</p>
          </div>
          <div className="gallery-grid">
            {gallery.map((image, index) => (
              <figure className={`gallery-item gallery-item-${(index % 6) + 1}`} key={image.src}>
                <img src={image.src} alt={image.alt} loading="lazy" />
              </figure>
            ))}
          </div>
        </section>

        <section id="contact" className="contact-section">
          <div className="contact-intro">
            <span className="eyebrow">Your next step starts here</span>
            <h2>Let’s find a practice <em>that feels right.</em></h2>
            <p>Ask about classes, timings or fees. Share a little about what you’re looking for and we’ll get back to you.</p>
            <div className="contact-details">
              <div><span className="detail-label">Visit us</span><address>47/4, Perumal Koil Street, Kottur,<br />Chennai – 600085, Tamil Nadu, India.<br />Near Kotturpuram Railway Station.</address></div>
              <div><span className="detail-label">Call or WhatsApp</span><a href="tel:+918754513113">87545 13113</a><br /><a href="tel:+918884887795">88848 87795</a></div>
              <div><span className="detail-label">Email</span><a href={`mailto:${studioEmail}`}>{studioEmail}</a></div>
            </div>
            <a className="text-link directions-link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${geo}`}>Get directions <span aria-hidden="true">→</span></a>
          </div>
          <div className="enquiry-card">
            <h3>Send us an enquiry</h3>
            <p>Fill this in and we’ll prepare your message for WhatsApp and email.</p>
            <form onSubmit={submitEnquiry}>
              <label htmlFor="enquiry-name">Your name</label>
              <input id="enquiry-name" name="name" type="text" autoComplete="name" placeholder="How should we address you?" required />
              <label htmlFor="enquiry-email">Email address</label>
              <input id="enquiry-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
              <label htmlFor="enquiry-message">How can we help?</label>
              <textarea id="enquiry-message" name="message" rows={4} placeholder="Ask about classes, timings, fees or anything else…" required />
              <button className="btn submit-btn" type="submit">Prepare my enquiry <span aria-hidden="true">→</span></button>
            </form>
            {enquiry && (
              <div className="enquiry-result" role="status">
                <strong>Your message is ready.</strong>
                <span>Please send it in both apps to complete your enquiry.</span>
                <div><a href={enquiry.whatsapp} target="_blank" rel="noreferrer">Open WhatsApp</a><a href={enquiry.email}>Open email</a></div>
              </div>
            )}
            <p className="form-note">This opens your WhatsApp and email apps with a drafted message. Please press send in each app; nothing is sent automatically from this website.</p>
          </div>
          <iframe
            className="map-frame"
            title="Map showing Arivukkadal Yoga in Kottur, Chennai"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.005},${latitude - 0.004},${longitude + 0.005},${latitude + 0.004}&layer=mapnik&marker=${geo}`}
          />
        </section>
      </main>
      <footer>
        <a className="footer-brand" href="#home"><img src="/images/logo/YOGA%20LOGO.jpeg" alt="" /> ARIVUKKADAL YOGA</a>
        <span>Kottur, Chennai · Practice with care.</span>
        <a href={`mailto:${studioEmail}`}>{studioEmail}</a>
        <a className="powered-by" href="https://suryainfotronics.in" target="_blank" rel="noreferrer">
          <span>Powered by</span>
          <img src="/images/poweredby%20logo/logo.jpeg" alt="" />
          <span>Surya Infotronics</span>
        </a>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
