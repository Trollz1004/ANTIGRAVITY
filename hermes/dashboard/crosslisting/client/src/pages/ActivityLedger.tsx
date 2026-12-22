import { OperationsPage } from "@/components/OperationsPage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Network, ScrollText } from "lucide-react";
import { trpc } from "@/lib/trpc";

const outcomeTone = (outcome: string) =>
  outcome === "succeeded" || outcome === "approved"
    ? "default"
    : outcome === "failed" || outcome === "blocked" || outcome === "rejected"
      ? "destructive"
      : "secondary";

export default function ActivityLedger() {
  const ledger = trpc.operations.ledger.useQuery();
  const utils = trpc.useUtils();
  const decide = trpc.approvals.decide.useMutation({
    onSuccess: () => {
      utils.operations.ledger.invalidate();
      utils.operations.overview.invalidate();
    },
  });
  return (
    <OperationsPage
      eyebrow="Unified operational record"
      title="Activity ledger"
      description="Trace catalog, inventory, listing, channel, approval, profile, exception, and system work through shared correlation IDs."
    >
      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Correlation timeline</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                A group holds the event trail and any currently open controls
                that share one operational correlation ID.
              </p>
            </div>
            <ScrollText className="h-6 w-6 text-primary" />
          </div>
          {ledger.isLoading ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading activity
            </div>
          ) : ledger.data?.groups.length ? (
            <div className="mt-6 space-y-4">
              {ledger.data.groups.map(group => (
                <div
                  key={group.correlationId}
                  className="rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-mono text-xs text-muted-foreground">
                      {group.correlationId}
                    </p>
                    <div className="flex gap-2">
                      <Badge variant="outline">
                        {group.events.length} events
                      </Badge>
                      {group.approvals.length ? (
                        <Badge variant="secondary">
                          {group.approvals.length} approvals
                        </Badge>
                      ) : null}
                      {group.exceptions.length ? (
                        <Badge variant="destructive">
                          {group.exceptions.length} exceptions
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    {group.events.map(event => (
                      <div
                        key={event.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-background px-3 py-2"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {event.action.replaceAll("_", " ")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {event.category} ·{" "}
                            {new Date(event.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <Badge
                          variant={
                            outcomeTone(event.outcome) as
                              | "default"
                              | "destructive"
                              | "secondary"
                          }
                        >
                          {event.outcome}
                        </Badge>
                      </div>
                    ))}
                  </div>
                  {group.approvals.length ? (
                    <div className="mt-3 space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
                      <p className="font-medium">Approval history</p>
                      {group.approvals.map(item => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2"
                        >
                          <p className="text-muted-foreground">
                            {item.action.replaceAll("_", " ")} ·{" "}
                            {item.subjectType} #{item.subjectId}
                          </p>
                          {item.status === "pending" ? (
                            <span className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={decide.isPending}
                                onClick={() =>
                                  decide.mutate({
                                    approvalId: item.id,
                                    decision: "approved",
                                  })
                                }
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={decide.isPending}
                                onClick={() =>
                                  decide.mutate({
                                    approvalId: item.id,
                                    decision: "rejected",
                                  })
                                }
                              >
                                Reject
                              </Button>
                            </span>
                          ) : (
                            <Badge
                              variant={
                                outcomeTone(item.status) as
                                  | "default"
                                  | "destructive"
                                  | "secondary"
                              }
                            >
                              {item.status}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {group.exceptions.length ? (
                    <div className="mt-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm">
                      <p className="font-medium text-destructive">
                        Open exception
                      </p>
                      {group.exceptions.map(item => (
                        <p key={item.id} className="mt-1 text-muted-foreground">
                          {item.message}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/20 p-6 text-sm leading-6 text-muted-foreground">
              No activity has been recorded. Controlled catalog, inventory,
              payload, profile, channel, approval, and system actions will
              appear here as grouped history.
            </div>
          )}
        </div>
        <aside className="space-y-5">
          <div className="rounded-2xl bg-slate-950 p-6 text-slate-50 shadow-sm">
            <Network className="h-7 w-7 text-teal-200" />
            <h2 className="mt-5 text-lg font-semibold">
              Correlation-first audit
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              A shared correlation ID connects a source action to its inventory,
              channel, approval, exception, and synchronization outcomes.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">Pending controls</h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Open exceptions
                </span>
                <Badge variant="secondary">
                  {ledger.data?.openExceptions.length ?? 0}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Pending approvals
                </span>
                <Badge variant="secondary">
                  {ledger.data?.pendingApprovals.length ?? 0}
                </Badge>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </OperationsPage>
  );
}
