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
  buildTeacherInviteMessage,
  buildMailtoHref,
  buildWhatsAppHref,
  buildSmsHref,
} from '../utils/credentialUtils.js';

export function TeacherCredentialsModal({ teacher, open, onClose, isNewlyCreated = false }) {
  const { college, markTeacherInviteSent, showToast } = useEduTrack();
  const [messageText, setMessageText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !teacher) return;
    setCopied(false);
    setMessageText(
      buildTeacherInviteMessage({
        collegeName: college.name,
        teacher,
        portalUrl: `${window.location.origin}/login`,
      })
    );
  }, [open, teacher, college.name]);

  if (!teacher) return null;

  const subject = `Your EduTrack Faculty Login Credentials (${teacher.teacherId})`;
  const mailtoHref = buildMailtoHref(teacher.email, subject, messageText);
  const whatsappHref = buildWhatsAppHref(teacher.phone, messageText);
  const smsHref = buildSmsHref(teacher.phone, messageText);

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
    markTeacherInviteSent(teacher.id, 'Copied');
    showToast(`Copied login message for ${teacher.name}.`);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleChannelClick = (channel) => {
    markTeacherInviteSent(teacher.id, channel);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        isNewlyCreated
          ? 'Teacher Added — Send Login Details'
          : 'Send Teacher Login Credentials'
      }
      subtitle={`${teacher.name} · ${teacher.teacherId} · ${teacher.department}`}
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
              Faculty account created. Share the Email ID and Password below via
              Email, WhatsApp, SMS, or copy the message.
            </div>
          </div>
        )}

        {/* Credential Summary Strip */}
        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Login Email ID</dt>
            <dd className="mt-1 break-all font-mono text-sm font-semibold text-[#0F2137]">
              {teacher.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Login Password</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-[#0F2137]">
              {teacher.password || 'teacher123'}
            </dd>
          </div>
          {teacher.phone && (
            <div className="sm:col-span-2 border-t border-slate-200 pt-3">
              <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                {teacher.phone}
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
            {teacher.inviteSentAt && (
              <span className="text-[11px] text-slate-500">
                Last shared via {teacher.inviteChannel || 'link'}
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

        {/* Real Browser-Safe Delivery Channels */}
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
            with the teacher&apos;s login details.
          </p>
        </div>
      </div>
    </Modal>
  );
}
