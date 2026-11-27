import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { BRAND_CONTENT } from '../content/siteContent';
import { useToast } from '../context/ToastContext';
import { apiClient } from '../lib/apiClient';

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Product & Sizing Question');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedNote(null);
    setSubmitting(true);

    try {
      const res = await apiClient.submitContact({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });
      setSubmittedNote(res.message);
      showToast('Message sent.', 'success');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send your message right now.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-[#23192D]">Contact ComfortCare</h1>
        <p className="mt-2 text-base text-[#5C4D6E]">
          Questions about Starter Kits, sizing, Bangladesh delivery, or school and organisation orders? Write to us below. We never ask for medical or diagnostic information.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6 sm:p-8">
          {submittedNote && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-xl border border-[#68458A]/30 bg-[#C8A9E8]/20 p-4 text-sm text-[#23192D]"
            >
              <CheckCircle2 className="h-5 w-5 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
              <p>{submittedNote}</p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900"
            >
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <FormField id="contact-name" label="Your Name" required>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Nusrat Rahman"
                className={INPUT_CLASSES}
              />
            </FormField>

            <FormField id="contact-email" label="Email Address" required>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={INPUT_CLASSES}
              />
            </FormField>

            <FormField id="contact-topic" label="Topic" required>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className={INPUT_CLASSES}
              >
                <option value="Product & Sizing Question">
                  Product & Sizing Question
                </option>
                <option value="Parents & Caregivers Support">
                  Parents & Caregivers Support
                </option>
                <option value="School or Organisation Enquiry">
                  School or Organisation Enquiry
                </option>
                <option value="Delivery in Bangladesh">
                  Delivery in Bangladesh
                </option>
                <option value="Other">Other</option>
              </select>
            </FormField>

            <FormField
              id="contact-message"
              label="Message"
              hint="Please share your question (minimum 10 characters)."
              required
            >
              <textarea
                id="contact-message"
                required
                minLength={10}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="w-full rounded-xl border border-[#E8DFF0] bg-[#FFFFFF] p-3.5 text-sm text-[#23192D] placeholder:text-[#5C4D6E]/65 focus:border-[#68458A] focus:outline-none"
              />
            </FormField>

            <Button type="submit" size="lg" loading={submitting}>
              Send Message
            </Button>
          </form>
        </div>

        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] p-6">
            <h2 className="text-lg font-semibold text-[#23192D]">
              Support Details (To Be Confirmed)
            </h2>
            <ul className="mt-4 space-y-4 text-sm text-[#5C4D6E]">
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#23192D]">Email</p>
                  <p>{BRAND_CONTENT.contactEmailPlaceholder}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#23192D]">Phone / WhatsApp</p>
                  <p>{BRAND_CONTENT.contactPhonePlaceholder}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#68458A] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#23192D]">Location</p>
                  <p>{BRAND_CONTENT.studioLocationPlaceholder}</p>
                </div>
              </li>
            </ul>
            <p className="mt-5 border-t border-[#E8DFF0] pt-4 text-xs text-[#5C4D6E]">
              Hours: {BRAND_CONTENT.supportHoursPlaceholder}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
