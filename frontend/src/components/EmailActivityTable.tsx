import { useEffect, useState } from "react";

interface EmailActivity {
  id: string;
  prospectId: string;
  emailType: string;
  subject: string;
  sentAt: string;
  openedAt: string | null;
  clickedAt: string | null;
  repliedAt: string | null;
  clickCount: number;
  status: string;
  replyText?: string;
  body?: string;
}

interface EmailActivityTableProps {
  prospectId?: string;
  prospectName?: string;
}

const STATUS_COLORS: Record<string, string> = {
  sent: "bg-blue-50 text-blue-700 border-blue-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  opened: "bg-purple-50 text-purple-700 border-purple-200",
  clicked: "bg-indigo-50 text-indigo-700 border-indigo-200",
  replied: "bg-emerald-50 text-emerald-700 border-emerald-200",
  bounced: "bg-red-50 text-red-700 border-red-200",
  failed: "bg-orange-50 text-orange-700 border-orange-200",
  pending: "bg-gray-50 text-gray-700 border-gray-200",
};

const STATUS_ICONS: Record<string, string> = {
  sent: "📤",
  delivered: "✓",
  opened: "📖",
  clicked: "🖱️",
  replied: "💬",
  bounced: "❌",
  failed: "⚠️",
  pending: "⏳",
};

export const EmailActivityTable = ({ prospectId, prospectName }: EmailActivityTableProps) => {
  const [emails, setEmails] = useState<EmailActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmails = async () => {
      if (!prospectId) return;

      try {
        setLoading(true);
        const res = await fetch(`/api/crm/emails/${prospectId}`);
        if (res.ok) {
          setEmails(await res.json());
        }
      } catch (error) {
        console.error("Error fetching emails:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [prospectId]);

  const getStatusBadge = (status: string) => {
    return STATUS_COLORS[status] || STATUS_COLORS.pending;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const getEngagementScore = (email: EmailActivity) => {
    let score = 0;
    if (email.openedAt) score += 1;
    if (email.clickedAt) score += 2;
    if (email.repliedAt) score += 5;
    return score;
  };

  if (!prospectId) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <p className="text-gray-500">Select a prospect to view email activity</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <p className="text-gray-500">No emails sent to this prospect yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">
          📧 Email Activity
          {prospectName && <span className="font-normal text-gray-600"> - {prospectName}</span>}
        </h2>
        <p className="text-sm text-gray-600 mt-1">{emails.length} emails sent</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">Subject</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">Type</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">Sent</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">Status</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">Engagement</th>
              <th className="px-6 py-3 text-left text-xs font-bold text-gray-700"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {emails.map(email => (
              <EmailRow
                key={email.id}
                email={email}
                isExpanded={expandedId === email.id}
                onToggleExpand={() => setExpandedId(expandedId === email.id ? null : email.id)}
                engagementScore={getEngagementScore(email)}
                formatDate={formatDate}
                getStatusBadge={getStatusBadge}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Delivered</p>
            <p className="text-lg font-bold text-gray-900">{emails.filter(e => e.status !== "pending").length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Opened</p>
            <p className="text-lg font-bold text-gray-900">{emails.filter(e => e.openedAt).length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Clicked</p>
            <p className="text-lg font-bold text-gray-900">{emails.filter(e => e.clickedAt).length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Replied</p>
            <p className="text-lg font-bold text-gray-900">{emails.filter(e => e.repliedAt).length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface EmailRowProps {
  email: EmailActivity;
  isExpanded: boolean;
  onToggleExpand: () => void;
  engagementScore: number;
  formatDate: (date: string | null) => string;
  getStatusBadge: (status: string) => string;
}

const EmailRow = ({
  email,
  isExpanded,
  onToggleExpand,
  engagementScore,
  formatDate,
  getStatusBadge,
}: EmailRowProps) => {
  return (
    <>
      <tr className="hover:bg-gray-50 cursor-pointer" onClick={onToggleExpand}>
        <td className="px-6 py-4">
          <p className="font-medium text-gray-900 truncate max-w-xs">{email.subject}</p>
        </td>
        <td className="px-6 py-4">
          <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">
            {email.emailType}
          </span>
        </td>
        <td className="px-6 py-4 text-sm text-gray-600">{formatDate(email.sentAt)}</td>
        <td className="px-6 py-4">
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full border ${getStatusBadge(email.status)}`}>
            <span>{STATUS_ICONS[email.status] || "•"}</span>
            {email.status}
          </span>
        </td>
        <td className="px-6 py-4">
          <EngagementScore score={engagementScore} email={email} />
        </td>
        <td className="px-6 py-4 text-right">
          <button
            onClick={e => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="text-gray-400 hover:text-gray-600 text-xl transition"
          >
            {isExpanded ? "▼" : "▶"}
          </button>
        </td>
      </tr>

      {isExpanded && (
        <tr className="bg-gray-50 border-t border-gray-200">
          <td colSpan={6} className="px-6 py-4">
            <ExpandedEmailDetails email={email} formatDate={formatDate} />
          </td>
        </tr>
      )}
    </>
  );
};

interface EngagementScoreProps {
  score: number;
  email: EmailActivity;
}

const EngagementScore = ({ email }: EngagementScoreProps) => {
  const getColor = () => {
    if (email.repliedAt) return "text-green-600 bg-green-50";
    if (email.clickedAt) return "text-blue-600 bg-blue-50";
    if (email.openedAt) return "text-purple-600 bg-purple-50";
    return "text-gray-600 bg-gray-50";
  };

  const getLabel = () => {
    if (email.repliedAt) return "Replied";
    if (email.clickedAt) return `${email.clickCount} clicks`;
    if (email.openedAt) return "Opened";
    return "Not opened";
  };

  return <span className={`text-xs font-semibold px-3 py-1 rounded-full ${getColor()}`}>{getLabel()}</span>;
};

interface ExpandedEmailDetailsProps {
  email: EmailActivity;
  formatDate: (date: string | null) => string;
}

const ExpandedEmailDetails = ({ email, formatDate }: ExpandedEmailDetailsProps) => {
  const timeline: Array<{ label: string; date: string | null; icon: string; color: string }> = [
    { label: "Sent", date: email.sentAt, icon: "📤", color: "blue" },
    { label: "Delivered", date: email.sentAt, icon: "✓", color: "green" },
    { label: "Opened", date: email.openedAt, icon: "📖", color: "purple" },
    { label: "Clicked", date: email.clickedAt, icon: "🖱️", color: "indigo" },
    { label: "Replied", date: email.repliedAt, icon: "💬", color: "emerald" },
  ];

  return (
    <div className="space-y-6">
      {/* Timeline */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-4">Email Timeline</h3>
        <div className="space-y-3">
          {timeline.map((event, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <span className="text-xl">{event.icon}</span>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{event.label}</p>
                <p className="text-sm text-gray-600">{event.date ? formatDate(event.date) : "Not yet"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Click Details */}
      {email.clickCount > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Click Activity</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>{email.clickCount}</strong> {email.clickCount === 1 ? "click" : "clicks"} recorded
              {email.clickedAt && ` on ${formatDate(email.clickedAt)}`}
            </p>
          </div>
        </div>
      )}

      {/* Reply Details */}
      {email.repliedAt && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Prospect Reply</h3>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <p className="text-sm text-gray-700 italic">"{email.replyText || "Reply received"}"</p>
            <p className="text-xs text-gray-600 mt-2">Replied on {formatDate(email.repliedAt)}</p>
          </div>
        </div>
      )}

      {/* Email Body */}
      {email.body && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Email Content</h3>
          <div className="bg-white border border-gray-200 rounded-lg p-4 max-h-40 overflow-y-auto">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{email.body}</p>
          </div>
        </div>
      )}
    </div>
  );
};
