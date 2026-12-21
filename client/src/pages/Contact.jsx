import { SITE } from '../config';
import { PAGES } from '../seo';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { Reveal, useDocTitle } from '../hooks.jsx';

export default function Contact() {
  useDocTitle(PAGES['/contact'].title, PAGES['/contact'].desc);
  return (<div className="wrap section two top">
    <Reveal><h1>Contact us</h1>
      <p className="muted">Tell us what you need and our team will get back to you with a quote.</p>
      <dl className="contact">
        <dt>Address</dt><dd>{SITE.address}</dd>
        <dt>Phone</dt><dd><a href={`tel:${SITE.phone}`}>{SITE.phone}</a></dd>
        <dt>WhatsApp</dt><dd><a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">Chat with us</a></dd>
        <dt>Email</dt><dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
      </dl></Reveal>
    <Reveal delay={120}><EnquiryForm className="formbox card-form" /></Reveal>
  </div>);
}
