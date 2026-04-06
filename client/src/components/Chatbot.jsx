import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageCircle, FiX, FiSend, FiMinimize2, FiZap } from 'react-icons/fi';
import './Chatbot.css';

const FAQ_DATA = [
  { q: "What payment methods do you accept?", a: "We accept Visa, MasterCard, UnionPay, PayPal, JazzCash, and EasyPaisa. All payments are processed in test/sandbox mode for this demo." },
  { q: "How do I track my order?", a: "Once your order is confirmed, you'll receive a tracking number. Go to your order history or contact our support team with your order ID." },
  { q: "What is your return policy?", a: "We offer a 30-day return policy on all products. Items must be in original condition. Contact support@nexvolt.com to initiate a return." },
  { q: "Do you offer warranties?", a: "Yes! All NexVolt custom PCs come with a 1-year warranty. Branded products carry the manufacturer's warranty (1–3 years depending on brand)." },
  { q: "How long does shipping take?", a: "Standard shipping: 5–7 business days. Express shipping: 2–3 business days. Free shipping on orders over $100." },
  { q: "Can I change or cancel my order?", a: "Orders can be modified or cancelled within 1 hour of placement. After that, please contact us as quickly as possible at support@nexvolt.com." },
  { q: "Do you ship internationally?", a: "Currently we ship within the US, Canada, UK, and Pakistan. More countries coming soon!" },
  { q: "How do I contact customer support?", a: "Email: support@nexvolt.com | Phone: +1 (800) NEX-VOLT | Live chat available Mon–Fri 9am–6pm PST." },
  { q: "Are the products genuine?", a: "100% genuine products. We source directly from authorized distributors and manufacturers. All NexVolt custom PCs are built in-house." },
  { q: "Do you offer student discounts?", a: "Yes! Students get 10% off with a valid .edu email. Contact us to verify and receive your discount code." }
];

const BOT_GREET = "👋 Hi! I'm **NexBot**, NexVolt's AI assistant. How can I help you today?\n\nPick a question below or type your own!";

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: BOT_GREET, time: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [showFAQ, setShowFAQ] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const findAnswer = (question) => {
    const q = question.toLowerCase();
    const match = FAQ_DATA.find(item =>
      item.q.toLowerCase().includes(q) ||
      q.includes(item.q.toLowerCase().split(' ').slice(0, 3).join(' '))
    );

    if (match) return match.a;

    // Keyword matching
    if (q.includes('pay') || q.includes('payment') || q.includes('visa') || q.includes('paypal')) {
      return FAQ_DATA[0].a;
    }
    if (q.includes('track') || q.includes('order') || q.includes('status')) {
      return FAQ_DATA[1].a;
    }
    if (q.includes('return') || q.includes('refund')) {
      return FAQ_DATA[2].a;
    }
    if (q.includes('warranty') || q.includes('guarantee')) {
      return FAQ_DATA[3].a;
    }
    if (q.includes('ship') || q.includes('deliver') || q.includes('delivery')) {
      return FAQ_DATA[4].a;
    }
    if (q.includes('cancel')) {
      return FAQ_DATA[5].a;
    }
    if (q.includes('international') || q.includes('country')) {
      return FAQ_DATA[6].a;
    }
    if (q.includes('contact') || q.includes('support') || q.includes('help')) {
      return FAQ_DATA[7].a;
    }
    if (q.includes('genuine') || q.includes('real') || q.includes('authentic')) {
      return FAQ_DATA[8].a;
    }
    if (q.includes('discount') || q.includes('student')) {
      return FAQ_DATA[9].a;
    }

    return "I'm not sure about that one! 🤔 For specific questions, please email us at **support@nexvolt.com** or call **+1 (800) NEX-VOLT**. We respond within 24 hours!";
  };

  const sendMessage = async (text) => {
    const userMsg = { from: 'user', text, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setShowFAQ(false);
    setTyping(true);

    // Simulate bot typing delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
    const answer = findAnswer(text);
    setTyping(false);
    setMessages(prev => [...prev, { from: 'bot', text: answer, time: new Date() }]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) sendMessage(input.trim());
  };

  const handleFAQClick = (faq) => {
    sendMessage(faq.q);
  };

  const formatText = (text) => {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  };

  return (
    <div className="chatbot-wrapper">
      {/* Chat window */}
      <AnimatePresence>
        {open && !minimized && (
          <motion.div
            className="chatbot-window"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', damping: 25 }}
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="chatbot-header-info">
                <div className="bot-avatar">
                  <FiZap />
                </div>
                <div>
                  <div className="bot-name">NexBot</div>
                  <div className="bot-status">● Online</div>
                </div>
              </div>
              <div className="chatbot-header-actions">
                <button onClick={() => setMinimized(true)} aria-label="Minimize"><FiMinimize2 /></button>
                <button onClick={() => setOpen(false)} aria-label="Close"><FiX /></button>
              </div>
            </div>

            {/* Messages */}
            <div className="chatbot-messages">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  className={`chat-msg ${msg.from}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {msg.from === 'bot' && (
                    <div className="bot-avatar-sm"><FiZap /></div>
                  )}
                  <div className="msg-bubble">
                    <p dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
                    <span className="msg-time">
                      {msg.time.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="chat-msg bot">
                  <div className="bot-avatar-sm"><FiZap /></div>
                  <div className="msg-bubble typing-bubble">
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* FAQ suggestions */}
            {showFAQ && (
              <div className="chatbot-faq">
                <p className="faq-label">Common questions:</p>
                <div className="faq-chips">
                  {FAQ_DATA.slice(0, 5).map((faq, i) => (
                    <button key={i} className="faq-chip" onClick={() => handleFAQClick(faq)}>
                      {faq.q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form className="chatbot-input" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Ask me anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="chat-input"
              />
              <button type="submit" className="chat-send-btn" disabled={!input.trim()}>
                <FiSend />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle button */}
      <motion.button
        className="chatbot-toggle"
        onClick={() => {
          setOpen(true);
          setMinimized(false);
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={{ boxShadow: ['0 0 15px rgba(108,99,255,0.4)', '0 0 30px rgba(108,99,255,0.8)', '0 0 15px rgba(108,99,255,0.4)'] }}
        transition={{ boxShadow: { repeat: Infinity, duration: 2 } }}
        aria-label="Open chat"
      >
        <AnimatePresence mode="wait">
          {open && !minimized ? (
            <motion.span key="x" initial={{ rotate: -90 }} animate={{ rotate: 0 }} exit={{ rotate: 90 }}>
              <FiX />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ rotate: 90 }} animate={{ rotate: 0 }} exit={{ rotate: -90 }}>
              <FiMessageCircle />
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span className="chat-badge">FAQ</span>
        )}
      </motion.button>
    </div>
  );
};

export default Chatbot;
