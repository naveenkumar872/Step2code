import { useEffect, type ReactNode } from 'react';
import { ThemeToggle } from '@/lib/theme';
import { Link, NavLink } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { LEGAL as L } from '@/data/legal';

const PAGES = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Use' },
  { to: '/refund', label: 'Refund Policy' },
  { to: '/shipping', label: 'Delivery Policy' },
  { to: '/contact', label: 'Contact Us' },
];

function LegalShell({ title, children, noContact }: { title: string; children: ReactNode; noContact?: boolean }) {
  useEffect(() => {
    document.title = `${title} · ${L.brand}`;
    window.scrollTo(0, 0);
  }, [title]);
  return (
    <div className="legal">
      <header className="legal-top">
        <Link to="/" aria-label={`${L.brand} home`}>
          <Logo />
        </Link>
        <nav>
          <ThemeToggle />
          {PAGES.map((p) => (
            <NavLink key={p.to} to={p.to} className={({ isActive }) => (isActive ? 'on' : '')}>
              {p.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="legal-body">
        <h1>{title}</h1>
        <p className="legal-date">Effective from {L.effectiveDate}</p>
        {children}
        {!noContact && (
          <>
            <h2>Contact us</h2>
            <p>
              {L.businessName}, {L.address}
              <br />
              Email: {L.contactEmail} · Phone: {L.phone}
              <br />
              <Link to="/contact">All contact details</Link>
            </p>
          </>
        )}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <p>
        This policy explains what personal data {L.brand} ("we", "us") collects when you use {L.website}, why we collect it, and the choices you have. We follow the Digital Personal Data Protection Act, 2023 (DPDP Act) and the Information Technology Act, 2000 of India.
      </p>

      <h2>1. What we collect</h2>
      <ul>
        <li>
          <b>Account details:</b> your name, email address, college, department and year of study, and your password (stored only as a secure one-way hash; nobody at {L.brand} can read it).
        </li>
        <li>
          <b>Learning progress:</b> lessons finished, practice answers, scores, streaks and similar activity, so you can continue where you left off on any device.
        </li>
        <li>
          <b>Payments:</b> the plan you bought, the amount, the date and the order number. Card, UPI and bank details are handled by our payment partner and never reach our servers.
        </li>
        <li>
          <b>Security and technical logs:</b> sign-in times, your IP address, and error reports from the website, used to keep accounts safe and fix problems.
        </li>
      </ul>
      <p>We do not collect your phone contacts, location or photos, and we do not show advertising.</p>

      <h2>2. Why we use it</h2>
      <ul>
        <li>to create and run your account and save your progress;</li>
        <li>to give you the plan you paid for and keep payment records required by law;</li>
        <li>to let your college's admin (teacher) see the class's progress, if you study through a college;</li>
        <li>to keep the platform secure, stop misuse, and fix errors;</li>
        <li>to answer your support questions and send important account emails (for example a password reset).</li>
      </ul>
      <p>We use your data only for these purposes. We do not sell or rent your personal data to anyone.</p>

      <h2>3. Consent</h2>
      <p>
        By creating an account you consent to this use of your data. You can withdraw consent at any time by asking us to delete your account (see section 7). <b>If you are under 18</b>, a parent or guardian must agree to this policy on your behalf before you sign up.
      </p>

      <h2>4. Who we share it with</h2>
      <ul>
        <li>
          <b>Service providers</b> who help us run the platform: hosting (Render), database and sign-in (Supabase, servers in Mumbai, India), email delivery, and the payment gateway. They may use the data only to provide their service to us.
        </li>
        <li>
          <b>Your college admin</b>, only if you joined through your college: your name, email, plan and learning progress.
        </li>
        <li>
          <b>Authorities</b>, when Indian law requires it.
        </li>
      </ul>

      <h2>5. How long we keep it</h2>
      <p>
        Account and progress data are kept while your account is open. Security logs are kept for 180 days. Payment records are kept for 8 years because tax law requires it. When you delete your account, the rest is deleted within 30 days (backups roll over within 30 more days).
      </p>

      <h2>6. Security</h2>
      <p>
        Data is sent over HTTPS, passwords are hashed, the database can only be reached by our server, and admin actions are recorded in an audit log. No system is perfectly secure; if a breach affects your data we will tell you and the authorities as the law requires.
      </p>

      <h2>7. Your rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>show you the personal data we hold about you;</li>
        <li>correct or update it;</li>
        <li>delete your account and data (except records the law makes us keep);</li>
        <li>name a person who can use these rights for you if you die or cannot act yourself.</li>
      </ul>
      <p>Email {L.contactEmail}. We reply within 30 days.</p>

      <h2>8. Cookies</h2>
      <p>
        We use only the cookies needed to keep you signed in. We store your learning progress in your browser's local storage so the site works quickly. We do not use advertising or tracking cookies.
      </p>

      <h2>9. Grievance Officer</h2>
      <p>
        If you have a complaint about how your data is handled, contact our Grievance Officer: {L.grievanceOfficer}, {L.grievanceEmail}. We will acknowledge it within 48 hours and try to resolve it within 30 days. If you are not satisfied you may approach the Data Protection Board of India.
      </p>

      <h2>10. Changes</h2>
      <p>If we change this policy, we will update the date above and, for important changes, tell you by email or on the website.</p>
    </LegalShell>
  );
}

// ---------------------------------------------------------------------------

export function TermsPage() {
  return (
    <LegalShell title="Terms of Use">
      <p>
        These terms are an agreement between you and {L.businessName} for using {L.brand} at {L.website}. By creating an account or using the website you agree to them. If you do not agree, please do not use {L.brand}.
      </p>

      <h2>1. Who can use it</h2>
      <p>
        {L.brand} is for students learning programming. If you are under 18, your parent or guardian must agree to these terms and the Privacy Policy for you. College admin accounts need an invite code from us.
      </p>

      <h2>2. Your account</h2>
      <ul>
        <li>Give true details when you sign up and keep them up to date.</li>
        <li>Keep your password secret. One account is for one person; do not share it.</li>
        <li>You are responsible for what happens in your account. Tell us at once if you think someone else is using it.</li>
      </ul>

      <h2>3. Plans and payment</h2>
      <ul>
        <li>The Free plan is free. Paid plans (Basic and Premium) unlock more lessons and practice, as shown on the Pricing page.</li>
        <li>
          Each payment gives access for <b>{L.planMonths} months</b> from the day you pay. Plans <b>do not renew automatically</b>; we never charge you again without you choosing to pay.
        </li>
        <li>Renewing before your plan ends adds the time on top of the time you have left. Upgrading from Basic to Premium costs only the difference and keeps your end date.</li>
        <li>Prices are in Indian Rupees and include any taxes shown at checkout. We may change prices for future purchases; this does not affect a plan you already bought.</li>
        <li>Refunds follow our <Link to="/refund">Refund Policy</Link>.</li>
      </ul>

      <h2>4. Fair use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>copy, download in bulk, resell, or publish our lessons, animations, problems or solutions;</li>
        <li>share paid content with people who have not paid;</li>
        <li>try to get around the paywall, break the security of the site, or overload it;</li>
        <li>upload anything unlawful or harmful, or pretend to be someone else.</li>
      </ul>
      <p>We may suspend or close accounts that break these rules. If we close an account for misuse, no refund is due.</p>

      <h2>5. Our content</h2>
      <p>
        All lessons, text, code examples, animations, design and the {L.brand} name belong to {L.businessName}. You may use them for your own learning only. Code you write yourself in the practice areas belongs to you.
      </p>

      <h2>6. Availability</h2>
      <p>
        We work to keep {L.brand} running, but it may sometimes be slow or unavailable for maintenance or reasons outside our control. We may improve, change or remove features over time. If we stop the service while you have a paid plan, we will refund the unused part of it.
      </p>

      <h2>7. No guarantee of results</h2>
      <p>
        {L.brand} helps you learn, but we cannot promise exam marks, placements or jobs. Content is provided "as is"; we try hard to keep it correct but it may contain mistakes. Please tell us if you find one.
      </p>

      <h2>8. Limit of liability</h2>
      <p>
        As far as the law allows, our total liability to you for any claim is limited to the amount you paid us in the 3 months before the claim. We are not liable for indirect losses such as lost data on your device or lost opportunities.
      </p>

      <h2>9. Ending your account</h2>
      <p>You can stop using {L.brand} at any time and ask us to delete your account. Sections 4, 5, 8 and 10 still apply after the account ends.</p>

      <h2>10. Law and disputes</h2>
      <p>
        These terms are governed by the laws of India. Please contact us first so we can try to sort out any problem. If that does not work, the courts of {L.city} will have jurisdiction.
      </p>

      <h2>11. Changes</h2>
      <p>We may update these terms. We will change the date above and, for important changes, tell you before they apply. Using {L.brand} after that means you accept the new terms.</p>
    </LegalShell>
  );
}

// ---------------------------------------------------------------------------

export function RefundPage() {
  return (
    <LegalShell title="Refund Policy">
      <p>We want you to be happy with your plan. This page explains when you can get your money back.</p>

      <h2>1. Plans are one-time payments</h2>
      <p>
        Each paid plan lasts {L.planMonths} months and <b>does not renew automatically</b>. There is nothing to cancel: when the time ends, your account simply goes back to the Free plan and keeps all your progress.
      </p>

      <h2>2. {L.refundDays}-day refund</h2>
      <p>
        If you are not happy, email {L.contactEmail} within <b>{L.refundDays} days of paying</b> with your account email and order number. We will refund the full amount, as long as you have not used a large part of the paid content (for example, finished more than about a quarter of the paid lessons or practice).
      </p>

      <h2>3. When we always refund</h2>
      <ul>
        <li>you were charged twice for the same plan;</li>
        <li>you paid but the plan was not activated and we cannot fix it within 2 working days;</li>
        <li>we stop the service while your plan is still running (we refund the unused part).</li>
      </ul>

      <h2>4. When we do not refund</h2>
      <ul>
        <li>requests made more than {L.refundDays} days after payment, except the cases in section 3;</li>
        <li>accounts closed because the Terms of Use were broken;</li>
        <li>the part of a plan already used when you upgrade or renew.</li>
      </ul>

      <h2>5. How the refund is paid</h2>
      <p>
        Approved refunds go back to the same card, UPI or bank account you paid from, within {L.refundProcessDays} working days of approval. Your bank may take a few more days to show it. When a refund is made, the paid plan is removed from your account.
      </p>
    </LegalShell>
  );
}

// ---------------------------------------------------------------------------

export function ShippingPage() {
  return (
    <LegalShell title="Shipping & Delivery Policy">
      <p>
        {L.brand} sells <b>online learning plans only</b>. We do not sell or ship any physical product, so there is nothing to deliver to your address and no shipping charge.
      </p>

      <h2>1. How you receive what you buy</h2>
      <ul>
        <li>
          Your plan (Basic or Premium) is added to your {L.brand} account <b>instantly</b>, as soon as the payment succeeds.
        </li>
        <li>Log in at {L.website} with the same account to use all the lessons, practice and tools in your plan, on any device with a web browser.</li>
        <li>You can see your plan and its end date on the Pricing page inside your account.</li>
      </ul>

      <h2>2. How long access lasts</h2>
      <p>
        Each plan gives access for <b>{L.planMonths} months</b> from the day of payment. It does not renew automatically. When it ends, your account goes back to the Free plan and keeps all your progress.
      </p>

      <h2>3. If your plan is not active after paying</h2>
      <p>
        Sometimes a bank takes a few minutes to confirm a payment. If your plan is still not active <b>30 minutes</b> after paying, email {L.contactEmail} or call {L.phone} with your account email and the payment reference. We will activate it within 1 working day, or refund you in full as described in our <Link to="/refund">Refund Policy</Link>.
      </p>

      <h2>4. Service area</h2>
      <p>The service is provided online and is meant for students in India. Prices are in Indian Rupees.</p>
    </LegalShell>
  );
}

// ---------------------------------------------------------------------------

export function ContactPage() {
  return (
    <LegalShell title="Contact Us" noContact>
      <p>Questions about lessons, your account, a payment or a refund? We are happy to help.</p>
      <div className="contact-grid">
        <a className="contact-card" href={`mailto:${L.contactEmail.split(' ')[0]}`}>
          <Mail />
          <b>Email</b>
          <span>{L.contactEmail}</span>
          <small>We reply within 1 working day.</small>
        </a>
        <a className="contact-card" href={`tel:${L.phone.replace(/[^+\d]/g, '')}`}>
          <Phone />
          <b>Phone / WhatsApp</b>
          <span>{L.phone}</span>
          <small>{L.supportHours}</small>
        </a>
        <div className="contact-card">
          <MapPin />
          <b>Address</b>
          <span>{L.businessName}</span>
          <span>{L.address}</span>
        </div>
        <div className="contact-card">
          <ShieldCheck />
          <b>Grievance Officer</b>
          <span>{L.grievanceOfficer}</span>
          <span>{L.grievanceEmail}</span>
          <small>For privacy or data complaints. We answer within 48 hours.</small>
        </div>
      </div>

      <h2>Before you write</h2>
      <ul>
        <li>
          <b>Forgot your password?</b> Use <Link to="/forgot-password">Forgot password</Link> on the login page to get a reset link by email.
        </li>
        <li>
          <b>Payment or refund?</b> Please include the email of your account and the payment reference. See the <Link to="/refund">Refund Policy</Link>.
        </li>
        <li>
          <b>College or bulk plans?</b> Write to us with your college name and the number of students.
        </li>
      </ul>
    </LegalShell>
  );
}
