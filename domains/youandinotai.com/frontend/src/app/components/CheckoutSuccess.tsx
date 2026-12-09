import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle } from 'lucide-react';

export interface CheckoutSuccessAction {
  to: string;
  label: string;
}

export interface CheckoutSuccessProps {
  /** Small label above the heading, such as "Verified". */
  kicker?: string;
  /** Heading, also the name of the region. */
  title: string;
  /** What was paid, in plain words. */
  paidLine: string;
  /** What changed on the account. */
  lead: string;
  /** What is now open on the account. Only what the code really unlocks. */
  unlocks: string[];
  /** What happens next. */
  nextLine: string;
  actions: CheckoutSuccessAction[];
}

const UNLOCKS_HEADING = 'Now open on your account';

function prefersReducedMotion(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * One line of text that rises out of its own mask (house motion: 0.8s,
 * cubic-bezier(0.16, 1, 0.3, 1), 0.06s between lines). With reduced motion
 * the text is simply there.
 */
function RiseLine({
  index,
  motion,
  children,
}: {
  index: number;
  motion: boolean;
  children: ReactNode;
}) {
  if (!motion) return <>{children}</>;
  return (
    <span className="km-rise-mask">
      <span
        className="km-rise-line"
        style={{ '--km-rise-i': String(index) } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}

/** The screen a buyer sees right after Square confirms the payment. */
export function CheckoutSuccess({
  kicker,
  title,
  paidLine,
  lead,
  unlocks,
  nextLine,
  actions,
}: CheckoutSuccessProps) {
  const [motion] = useState(() => !prefersReducedMotion());
  const titleId = useId();
  const unlocksId = useId();
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  // Screen readers land on the heading; the page itself does not jump.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  // Lines rise in reading order: title, paid line, lead, list heading, each
  // unlocked item, then the next step.
  const firstUnlockLine = 4;
  const nextStepLine = firstUnlockLine + unlocks.length;

  return (
    <section
      aria-labelledby={titleId}
      data-motion={motion ? 'full' : 'reduced'}
      className="km-success glass-strong rounded-xl p-5 sm:p-6 md:p-8"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#3A3F45] bg-[#1A1E25] text-[#FFD21E]">
        <CheckCircle size={26} aria-hidden="true" />
      </div>
      {kicker && <div className="app-kicker mb-2">{kicker}</div>}
      <h2
        id={titleId}
        ref={headingRef}
        tabIndex={-1}
        className="app-title outline-none"
      >
        <RiseLine index={0} motion={motion}>
          {title}
        </RiseLine>
      </h2>
      <p className="mt-3 text-lg font-semibold leading-7 text-[#F4F1EA]">
        <RiseLine index={1} motion={motion}>
          {paidLine}
        </RiseLine>
      </p>
      <p className="mt-2 text-base font-medium leading-7 text-[#C9CBCE]">
        <RiseLine index={2} motion={motion}>
          {lead}
        </RiseLine>
      </p>

      <h3 id={unlocksId} className="mt-6 text-base text-[#F4F1EA]">
        <RiseLine index={3} motion={motion}>
          {UNLOCKS_HEADING}
        </RiseLine>
      </h3>
      <ul aria-labelledby={unlocksId} className="mt-3 space-y-2">
        {unlocks.map((item, index) => (
          <li
            key={item}
            className="flex gap-3 text-base font-medium leading-7 text-[#F4F1EA]"
          >
            <span
              aria-hidden="true"
              className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD21E]"
            />
            <span className="min-w-0 flex-1">
              <RiseLine index={firstUnlockLine + index} motion={motion}>
                {item}
              </RiseLine>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-base font-medium leading-7 text-[#C9CBCE]">
        <RiseLine index={nextStepLine} motion={motion}>
          {nextLine}
        </RiseLine>
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {actions.map((action, index) => (
          <Link
            key={action.to + action.label}
            to={action.to}
            className={`${
              index === 0 ? 'app-button-accent' : 'app-button-outline'
            } w-full justify-center px-6 py-4 no-underline sm:w-auto`}
          >
            {action.label}
            {index === 0 && <ArrowRight size={16} aria-hidden="true" />}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CheckoutSuccess;
