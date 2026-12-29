import { useState } from 'react';
import { Calendar } from 'lucide-react';

export const REPORT_REASONS = [
  {
    value: 'harassment',
    label: 'Harassment or threats',
    description:
      'Includes bullying, stalking, threats of violence, hate speech',
  },
  {
    value: 'spam',
    label: 'Spam or unwanted offers',
    description: 'Unwanted promotional content or persistent messaging',
  },
  {
    value: 'impersonation',
    label: 'Impersonation',
    description: 'Someone pretending to be someone else',
  },
  {
    value: 'minor-risk',
    label: 'Possible minor-safety issue',
    description: 'Concern about underage user or inappropriate conduct',
  },
  {
    value: 'scam',
    label: 'Scam or payment manipulation',
    description: 'Financial fraud or deceptive payment schemes',
  },
  {
    value: 'inappropriate',
    label: 'Inappropriate content',
    description: 'Explicit images, offensive material, or violating content',
  },
  {
    value: 'other',
    label: 'Other safety concern',
    description: 'Any other safety issue not covered above',
  },
];

export const URGENCY_LEVELS = [
  { value: 'low', label: 'Not Urgent', color: 'bg-gray-400' },
  { value: 'medium', label: 'Serious', color: 'bg-orange-500' },
  { value: 'high', label: 'Critical', color: 'bg-red-500' },
];

const CONTEXT_CHECKBOXES = [
  { id: 'affected-others', label: 'This affected others' },
  { id: 'messaged-friend', label: "I've messaged a friend about this" },
  { id: 'uncomfortable-irl', label: 'I feel uncomfortable meeting IRL' },
  { id: 'contacted-authorities', label: "I've contacted authorities" },
];

interface ReportFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ReportForm({
  onSubmit,
  onCancel,
  isLoading = false,
}: ReportFormProps) {
  const [reason, setReason] = useState(REPORT_REASONS[0].value);
  const [details, setDetails] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [urgency, setUrgency] = useState('medium');
  const [context, setContext] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      reason,
      details,
      incidentDate,
      urgency,
      context,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="mb-6">
        <label className="block text-sm font-black uppercase tracking-[0.14em] text-[#5c594f] mb-3">
          Select a reason for your report
        </label>

        <div className="relative">
          <select
            value={reason}
            onChange={e => setReason(e.target.value)}
            className="app-input w-full appearance-none pr-10"
          >
            {REPORT_REASONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {REPORT_REASONS.find(r => r.value === reason)?.description && (
          <p className="mt-2 text-xs text-gray-600">
            {REPORT_REASONS.find(r => r.value === reason)?.description}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-black uppercase tracking-[0.14em] text-[#5c594f] mb-3">
          When did this happen?
        </label>
        <div className="relative">
          <input
            type="date"
            value={incidentDate}
            onChange={e => setIncidentDate(e.target.value)}
            className="app-input w-full pl-10"
          />
          <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-black uppercase tracking-[0.14em] text-[#5c594f] mb-3">
          Describe what happened
        </label>
        <textarea
          value={details}
          onChange={e => setDetails(e.target.value)}
          rows={4}
          placeholder="I noticed..."
          className="app-input min-h-[8rem] resize-y"
        />
      </div>

      <p className="rounded-lg border-2 border-[#111111] p-3 text-sm font-bold text-[#111111]">
        Please do not send intimate pictures. Describe what you saw. To have an
        intimate picture of you removed,{' '}
        <a href="/remove-image" className="underline">
          use this page
        </a>
        .
      </p>

      <div>
        <label className="block text-sm font-black uppercase tracking-[0.14em] text-[#5c594f] mb-3">
          Is this urgent?
        </label>
        <div className="flex gap-4">
          {URGENCY_LEVELS.map(level => (
            <label key={level.value} className="flex items-center gap-2">
              <input
                type="radio"
                name="urgency"
                value={level.value}
                checked={urgency === level.value}
                onChange={e => setUrgency(e.target.value)}
                className="h-4 w-4 text-[#ff4f00]"
              />
              <span
                className={`inline-block h-3 w-3 rounded-full ${level.color}`}
              ></span>
              <span className="text-sm">{level.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-black uppercase tracking-[0.14em] text-[#5c594f] mb-3">
          Additional context
        </label>
        <div className="space-y-2">
          {CONTEXT_CHECKBOXES.map(checkbox => (
            <label key={checkbox.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={context[checkbox.id] || false}
                onChange={e =>
                  setContext(prev => ({
                    ...prev,
                    [checkbox.id]: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300 text-[#ff4f00] focus:ring-[#ff4f00]"
              />
              <span className="text-sm">{checkbox.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="app-button-accent flex-1 justify-center px-5 py-3 disabled:opacity-60"
        >
          {isLoading ? 'Submitting Report...' : 'Submit Report'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="app-button-outline flex-1 justify-center px-5 py-3"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
