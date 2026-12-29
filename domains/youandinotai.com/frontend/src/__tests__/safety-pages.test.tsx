import { readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import LandingPage, { PublicSupportPage } from '../App';
import { ReportForm } from '../app/components/ReportForm';
import { SafetyDrawer } from '../app/components/SafetyDrawer';
import { RemoveImage } from '../app/pages/RemoveImage';
import SafetyDesk from '../app/pages/SafetyDesk';
import { api } from '../lib/api';

vi.mock('../lib/api', () => ({
  api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  ApiError: class ApiError extends Error {},
}));

const post = vi.mocked(api.post);
const get = vi.mocked(api.get);

const REQUEST = {
  request_number: 'YA-ABC',
  status: 'open',
  outcome: null,
  received_at: '2026-12-29T10:00:00Z',
  due_at: '2026-12-31T10:00:00Z',
  closed_at: null,
};

function show(node: React.ReactNode) {
  return render(<MemoryRouter>{node}</MemoryRouter>);
}

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
});

describe('picture removal page', () => {
  function fill() {
    const type = (label: RegExp, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    type(/where is it/i, 'Profile named Sam');
    type(/how can we reach you/i, 'pat@example.com');
    type(/your full name/i, 'Pat Example');
  }

  it('says what to do, the 48 hours, and never offers a file picker', () => {
    const { container } = show(<RemoveImage />);
    expect(container.textContent).toContain('48 hours');
    expect(container.textContent).toContain('Do not send us the picture');
    expect(container.querySelector('input[type="file"]')).toBeNull();
  });

  it('sends the request and shows the request number', async () => {
    post.mockResolvedValue(REQUEST);
    show(<RemoveImage />);
    fill();
    fireEvent.click(screen.getByLabelText(/without the consent/i));
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));
    await screen.findByText('YA-ABC');
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      block: 'start',
    });
    expect(post).toHaveBeenCalledWith('/safety/removal-requests', {
      full_name: 'Pat Example',
      contact: 'pat@example.com',
      location: 'Profile named Sam',
      statement: '',
      for_someone_else: false,
      under_18: false,
      good_faith: true,
    });
  });

  it('keeps the form and gives the email address when sending fails', async () => {
    post.mockRejectedValue(new Error('offline'));
    show(<RemoveImage />);
    fill();
    fireEvent.click(screen.getByLabelText(/without the consent/i));
    fireEvent.click(screen.getByRole('button', { name: /send request/i }));
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('contact@youandinotai.com');
    expect(
      (screen.getByLabelText(/where is it/i) as HTMLTextAreaElement).value
    ).toBe('Profile named Sam');
  });

  it('looks up a request by its number', async () => {
    get.mockResolvedValue({
      ...REQUEST,
      status: 'closed',
      outcome: 'removed',
    });
    show(<RemoveImage />);
    fireEvent.change(screen.getByLabelText(/request number/i), {
      target: { value: ' ya-abc ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /check/i }));
    await screen.findByText(/we took it down/i);
    expect(get).toHaveBeenCalledWith('/safety/removal-requests/ya-abc');
  });

  it('is linked from the home page footer, the support page and safety tools', () => {
    const home = show(<LandingPage />);
    expect(
      home.container.querySelector('footer a[href="/remove-image"]')
    ).not.toBeNull();
    home.unmount();
    const support = show(<PublicSupportPage />);
    expect(
      support.container.querySelector('a[href="/remove-image"]')
    ).not.toBeNull();
    support.unmount();
    const drawer = render(
      <SafetyDrawer
        open
        targetUserId="u"
        targetName="Alex"
        source="chat"
        onClose={vi.fn()}
      />
    );
    expect(
      drawer.container.querySelector('a[href="/remove-image"]')
    ).not.toBeNull();
  });

  it('has public and operator routes', () => {
    const main = readFileSync(path.resolve(__dirname, '../main.tsx'), 'utf8');
    expect(main).toContain('path="/remove-image"');
    expect(main).toContain('path="/app/admin/safety"');
  });
});

describe('report form', () => {
  it('asks people not to send intimate pictures and has no file picker', () => {
    const { container } = render(
      <ReportForm onSubmit={vi.fn()} onCancel={vi.fn()} />
    );
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(container.textContent).toContain('do not send intimate pictures');
  });

  it('keeps showing the reason that was picked', () => {
    render(<ReportForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'minor-risk' },
    });
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe(
      'minor-risk'
    );
  });
});

describe('operator safety desk', () => {
  const CASE = {
    id: 'c1',
    number: 'YA-ONE',
    kind: 'user_report',
    category: 'minor_safety',
    status: 'open',
    outcome: null,
    subject_user_id: 'u1',
    contact: 'r@example.com',
    details: {
      reason: 'minor-risk',
      urgency: 'high',
      details: 'Says they are 16',
    },
    snapshot: {
      member: { id: 'u1', display_name: 'Target', email: 't@example.com' },
      messages: [
        {
          id: 'm1',
          from_reported_member: true,
          content: 'hello there',
          sent_at: '2026-12-29T10:00:00Z',
        },
      ],
    },
    actions: [],
    account_hidden: false,
    ncmec_report_number: null,
    hold_until: null,
    created_at: '2026-12-29T10:00:00Z',
    due_at: null,
    closed_at: null,
  };

  it('loads the next cases, counting only the ones still waiting', async () => {
    const page = Array.from({ length: 100 }, (_, n) => ({
      ...CASE,
      id: `c${n}`,
      number: `YA-${n}`,
    }));
    get.mockResolvedValueOnce(page);
    get.mockResolvedValueOnce([page[99], { ...CASE, id: 'x', number: 'YA-X' }]);
    show(<SafetyDesk />);
    fireEvent.click(await screen.findByText('Show more'));
    await screen.findByText('YA-X');
    expect(get).toHaveBeenLastCalledWith(
      '/safety/cases?status=open&offset=100'
    );
    expect(screen.getAllByText('YA-99')).toHaveLength(1);
    expect(screen.queryByText('Show more')).toBeNull();
  });

  it('keeps the list of the chosen tab when an older answer comes late', async () => {
    const page = Array.from({ length: 100 }, (_, n) => ({
      ...CASE,
      id: `c${n}`,
      number: `YA-${n}`,
    }));
    let late: (cases: unknown[]) => void = () => {};
    get.mockResolvedValueOnce(page);
    get.mockReturnValueOnce(new Promise(resolve => (late = resolve)));
    get.mockResolvedValueOnce([
      { ...CASE, id: 'f', number: 'YA-DONE', status: 'closed' },
    ]);
    show(<SafetyDesk />);
    fireEvent.click(await screen.findByText('Show more'));
    fireEvent.click(screen.getByText('Finished'));
    await screen.findByText('YA-DONE');
    await act(async () => late([{ ...CASE, id: 'x', number: 'YA-X' }]));
    expect(screen.queryByText('YA-X')).toBeNull();
    expect(screen.getByText('YA-DONE')).toBeTruthy();
  });

  it('shows a case, the reporting link for child safety, and hides the account', async () => {
    get.mockResolvedValue([CASE]);
    post.mockResolvedValue({ ...CASE, account_hidden: true });
    show(<SafetyDesk />);
    await screen.findByText('YA-ONE');
    expect(screen.getByText('hello there')).toBeTruthy();
    expect(screen.getByText('Possible minor-safety issue')).toBeTruthy();
    expect(screen.getByText('Critical')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: /report to ncmec/i })
        .getAttribute('href')
    ).toBe('https://report.cybertip.org/');
    fireEvent.click(screen.getByRole('button', { name: /hide this account/i }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/safety/cases/c1/actions', {
        action: 'hide_account',
      })
    );
    await screen.findByRole('button', { name: /show this account again/i });
  });

  it('says so when nothing is waiting', async () => {
    get.mockResolvedValue([]);
    show(<SafetyDesk />);
    await screen.findByText(/nothing is waiting/i);
  });
});
