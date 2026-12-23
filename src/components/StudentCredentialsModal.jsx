import React, { useState, useEffect } from 'react';
import {
  Mail,
  MessageSquare,
  Send,
  Copy,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { Modal } from './Modal.jsx';
import { useEduTrack } from '../context/EduTrackContext.jsx';
import {
  buildStudentInviteMessage,
  buildMailtoHref,
  buildWhatsAppHref,
  buildSmsHref,
} from '../utils/credentialUtils.js';
import { getYearLabel } from '../utils/dateUtils.js';

export function StudentCredentialsModal({
  student,
  open,
  onClose,
  isNewlyCreated = false,
  teacherName = '',
}) {
  const { college, markStudentInviteSent, showToast } = useEduTrack();
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !student) return;
    setCopied(false);
    setMessageText(
      buildStudentInviteMessage({
        collegeName: college.name,
        student,
        teacherName,
        portalUrl: `${window.location.origin}/login`,
      })
    );
  }, [open, student, college.name, teacherName]);

  if (!student) return null;

  const subject = `Your EduTrack Student Login Credentials (${student.registerNumber})`;
  const mailtoHref = buildMailtoHref(student.email, subject, messageText);
  const whatsappHref = buildWhatsAppHref(student.phone, messageText);
  const smsHref = buildSmsHref(student.phone, messageText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = messageText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    markStudentInviteSent(student.id, 'Copied');
    showToast(`Copied login message for ${student.name}.`);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleChannelClick = (channel) => {
    markStudentInviteSent(student.id, channel);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isNewlyCreated
          ? 'Student Added — Send Login Details'
          : 'Send Student Login Credentials'
      }
      subtitle={`${student.name} · ${student.registerNumber} · ${student.department} (${getYearLabel(student.year)} – ${student.section})`}
      maxWidth="max-w-xl"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#0F2137] px-5 py-2 text-sm font-medium text-white hover:bg-[#183251]"
        >
          Done
        </button>
      }
    >
      <div className="space-y-5">
        {isNewlyCreated && (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              Student account created with an auto-generated Email ID and
              Password. Share the details below via Email, WhatsApp, SMS, or
              copy the message.
            </div>
          </div>
        )}

        {/* Credential Summary Strip */}
        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Login Email ID</dt>
            <dd className="mt-1 break-all font-mono text-sm font-semibold text-[#0F2137]">
              {student.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Login Password</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-[#0F2137]">
              {student.password || 'student123'}
            </dd>
          </div>
          {student.phone && (
            <div className="sm:col-span-2 border-t border-slate-200 pt-3">
              <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                {student.phone}
              </dd>
            </div>
          )}
        </dl>

        {/* Editable Message Preview */}
        <label className="block">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Message Preview (editable before sending)
            </span>
            {student.inviteSentAt && (
              <span className="text-[11px] text-slate-500">
                Last shared via {student.inviteChannel || 'link'}
              </span>
            )}
          </div>
          <textarea
            rows={8}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800 focus:border-[#23466E] focus:outline-none"
          />
        </label>

        {/* Delivery Channels */}
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-600">
            Send credentials directly
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <a
              href={mailtoHref}
              onClick={() => handleChannelClick('Email App')}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F2137] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#183251]"
            >
              <Mail className="h-4 w-4" />
              Open in Email App
            </a>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleChannelClick('WhatsApp')}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#15803D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#166534]"
            >
              <Send className="h-4 w-4" />
              Send via WhatsApp
            </a>

            <a
              href={smsHref}
              onClick={() => handleChannelClick('SMS')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <MessageSquare className="h-4 w-4" />
              Send via SMS
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#15803D]" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Message
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Because EduTrack runs locally in your browser without a mail server,
            these buttons open your own Email, WhatsApp, or SMS app pre-filled
            with the student&apos;s login details.
          </p>
        </div>
      </div>
    </Modal>
  );
}
