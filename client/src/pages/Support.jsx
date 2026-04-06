import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiChevronDown, FiMail, FiPhone, FiMessageCircle,
  FiPackage, FiTruck, FiShield, FiCreditCard, FiZap
} from 'react-icons/fi';
import './Support.css';

const FAQ_SECTIONS = [
  {
    icon: <FiCreditCard />,
    title: 'Payments & Billing',
    questions: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept Visa, MasterCard, UnionPay, PayPal, JazzCash, and EasyPaisa. Currently operating in test/sandbox mode — no real charges are made.'
      },
      {
        q: 'Is my payment information secure?',
        a: 'Yes! We use bank-grade 256-bit SSL encryption for all transactions. Your payment data is never stored on our servers.'
      },
      {
        q: 'When will I be charged?',
        a: 'You are charged immediately upon placing your order. In sandbox mode, no actual charge occurs — this simulates the payment flow.'
      },
      {
        q: 'Can I get a refund?',
        a: 'Yes. Refunds are processed within 5–7 business days to your original payment method. Contact support@nexvolt.com to initiate a refund.'
      }
    ]
  },
  {
    icon: <FiTruck />,
    title: 'Shipping & Delivery',
    questions: [
      {
        q: 'How long does shipping take?',
        a: 'Standard: 5–7 business days. Express: 2–3 business days. Same-day delivery available in select cities.'
      },
      {
        q: 'Do you offer free shipping?',
        a: 'Yes! Orders over $100 qualify for free standard shipping. Express shipping is available at additional cost.'
      },
      {
        q: 'Do you ship internationally?',
        a: 'We currently ship to US, Canada, UK, and Pakistan. More countries are being added. Check at checkout for availability.'
      },
      {
        q: 'How do I track my shipment?',
        a: 'Once shipped, you\'ll receive a tracking number via email. Use it on our website or the carrier\'s site to track your package.'
      }
    ]
  },
  {
    icon: <FiPackage />,
    title: 'Orders & Returns',
    questions: [
      {
        q: 'Can I cancel or modify my order?',
        a: 'Orders can be cancelled or modified within 1 hour of placement. After that, contact us immediately at support@nexvolt.com.'
      },
      {
        q: 'What is your return policy?',
        a: '30-day return policy on all products. Items must be in original, unused condition with all packaging. Custom-built PCs have a 14-day return window.'
      },
      {
        q: 'My order arrived damaged. What do I do?',
        a: 'Take photos of the damage and contact us within 48 hours at support@nexvolt.com. We\'ll arrange a replacement or full refund immediately.'
      },
      {
        q: 'How do I return an item?',
        a: 'Email support@nexvolt.com with your order number and reason for return. We\'ll send a prepaid return label within 24 hours.'
      }
    ]
  },
  {
    icon: <FiShield />,
    title: 'Warranty & Support',
    questions: [
      {
        q: 'What warranty do products come with?',
        a: 'NexVolt custom PCs: 1 year parts + labor. Laptops: manufacturer warranty (1–3 years). All accessories: 1 year. GPUs and CPUs: manufacturer warranty.'
      },
      {
        q: 'How do I make a warranty claim?',
        a: 'Contact support@nexvolt.com with your order number and issue description. Our tech team will diagnose and resolve within 2 business days.'
      },
      {
        q: 'Do you offer technical support?',
        a: 'Yes! Free technical support for all purchases. Email us or use the live chat for setup help, troubleshooting, and driver assistance.'
      },
      {
        q: 'Can you help me choose the right product?',
        a: 'Absolutely! Use our chatbot for quick recommendations, or email us with your budget and use case for personalized advice.'
      }
    ]
  }
];

const FAQItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={`faq-item ${open ? 'open' : ''}`}>
      <button className="faq-question" onClick={() => setOpen(!open)}>
        <span>{q}</span>
        <motion.span
          className="faq-chevron"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <FiChevronDown />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="faq-answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <p>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Support = () => {
  const [activeSection, setActiveSection] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="support-page">
      {/* Hero */}
      <div className="support-hero">
        <div className="support-hero-bg" />
        <div className="container">
          <motion.div
            className="support-hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="support-badge">
              <FiZap /> Support Center
            </div>
            <h1>How can we help you?</h1>
            <p>Find answers to common questions or reach out to our team</p>
          </motion.div>
        </div>
      </div>

      {/* Quick contact cards */}
      <div className="container">
        <div className="contact-cards">
          <motion.div
            className="contact-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="contact-card-icon"><FiMail /></div>
            <h3>Email Support</h3>
            <p>Get a response within 24 hours</p>
            <a href="mailto:support@nexvolt.com" className="contact-link">
              support@nexvolt.com
            </a>
          </motion.div>
          <motion.div
            className="contact-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <div className="contact-card-icon"><FiPhone /></div>
            <h3>Phone Support</h3>
            <p>Mon–Fri, 9am–6pm PST</p>
            <a href="tel:+18006398658" className="contact-link">
              +1 (800) NEX-VOLT
            </a>
          </motion.div>
          <motion.div
            className="contact-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <div className="contact-card-icon"><FiMessageCircle /></div>
            <h3>Live Chat</h3>
            <p>Chat with NexBot 24/7</p>
            <button
              className="contact-link"
              onClick={() => {
                const btn = document.querySelector('.chatbot-toggle');
                if (btn) btn.click();
              }}
            >
              Start Chat →
            </button>
          </motion.div>
        </div>

        {/* FAQ sections */}
        <div className="faq-section-wrapper">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="section-subtitle">Browse by category or search above</p>
          </motion.div>

          {/* Section tabs */}
          <div className="faq-section-tabs">
            <button
              className={`faq-section-tab ${activeSection === null ? 'active' : ''}`}
              onClick={() => setActiveSection(null)}
            >
              All
            </button>
            {FAQ_SECTIONS.map((section, i) => (
              <button
                key={i}
                className={`faq-section-tab ${activeSection === i ? 'active' : ''}`}
                onClick={() => setActiveSection(activeSection === i ? null : i)}
              >
                {section.icon} {section.title}
              </button>
            ))}
          </div>

          {/* FAQ lists */}
          <div className="faq-sections-grid">
            {FAQ_SECTIONS.map((section, i) => {
              if (activeSection !== null && activeSection !== i) return null;
              return (
                <motion.div
                  key={i}
                  className="faq-section-block"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="faq-section-header">
                    <span className="faq-section-icon">{section.icon}</span>
                    <h3>{section.title}</h3>
                  </div>
                  <div className="faq-list">
                    {section.questions.map((item, j) => (
                      <FAQItem key={j} q={item.q} a={item.a} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Contact form */}
        <div className="contact-section" id="contact">
          <motion.div
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title">Still have questions?</h2>
            <p className="section-subtitle">Send us a message and we'll get back to you within 24 hours</p>
          </motion.div>

          <div className="contact-form-wrapper">
            {submitted ? (
              <motion.div
                className="form-success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="success-checkmark">✓</div>
                <h3>Message Sent!</h3>
                <p>We'll get back to you within 24 hours.</p>
              </motion.div>
            ) : (
              <motion.form
                className="contact-form"
                onSubmit={handleContactSubmit}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Your Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="John Doe"
                      value={contactForm.name}
                      onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="john@example.com"
                      value={contactForm.email}
                      onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Order issue, product question, etc."
                    value={contactForm.subject}
                    onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea
                    className="form-input"
                    rows={5}
                    placeholder="Describe your issue or question in detail..."
                    value={contactForm.message}
                    onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))}
                    required
                    style={{ resize: 'vertical', minHeight: '120px' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary submit-contact-btn">
                  Send Message
                </button>
              </motion.form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
