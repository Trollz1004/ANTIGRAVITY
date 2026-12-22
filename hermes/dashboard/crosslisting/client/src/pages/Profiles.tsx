import { OperationsPage } from "@/components/OperationsPage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BrainCircuit, KeyRound, Loader2, Plus, Shield } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { FormEvent, useState } from "react";

export default function Profiles() {
  const utils = trpc.useUtils();
  const profiles = trpc.profiles.list.useQuery();
  const [form, setForm] = useState({
    name: "",
    purpose: "",
    memorySummary: "",
    skillKeys: "catalog-review",
    allowedActions: ["prepare", "validate"] as (
      | "prepare"
      | "validate"
      | "route"
      | "draft"
    )[],
    channelScope: ["ebay"] as (
      | "ebay"
      | "google_merchant"
      | "facebook_marketplace"
      | "mercari"
      | "poshmark"
    )[],
  });
  const create = trpc.profiles.create.useMutation({
    onSuccess: () => {
      utils.profiles.list.invalidate();
      utils.operations.overview.invalidate();
      setForm({
        name: "",
        purpose: "",
        memorySummary: "",
        skillKeys: "catalog-review",
        allowedActions: ["prepare", "validate"],
        channelScope: ["ebay"],
      });
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    create.mutate({
      name: form.name,
      purpose: form.purpose,
      memorySummary: form.memorySummary || undefined,
      skillKeys: form.skillKeys
        .split(",")
        .map(value => value.trim())
        .filter(Boolean),
      allowedActions: form.allowedActions,
      channelScope: form.channelScope,
    });
  };
  return (
    <OperationsPage
      eyebrow="Scoped automation"
      title="Automation profiles"
      description="Each profile receives a defined purpose, memory reference, assigned skills, channel scope, and allowed actions. Profiles cannot bypass approval or credential controls."
    >
      <section className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: BrainCircuit,
            title: "Profile memory",
            copy: "Store short, purpose-specific operating context. Never store marketplace credentials in profile memory.",
          },
          {
            icon: KeyRound,
            title: "Assigned skills",
            copy: "Attach only the skills needed for the stated use case and review each allowed action.",
          },
          {
            icon: Shield,
            title: "Approval boundary",
            copy: "A profile can prepare, validate, or route work, but approval-gated actions stay under LLC control.",
          },
        ].map(item => (
          <div
            key={item.title}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <item.icon className="h-7 w-7 text-primary" />
            <h2 className="mt-5 text-lg font-semibold">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {item.copy}
            </p>
            <Badge variant="outline" className="mt-5">
              Disabled until configured
            </Badge>
          </div>
        ))}
      </section>
      <section className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <form
          onSubmit={submit}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Create profile</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            New profiles are disabled and approval-required by default.
          </p>
          <div className="mt-5 grid gap-3">
            <input
              required
              value={form.name}
              onChange={event => setForm({ ...form, name: event.target.value })}
              placeholder="Profile name"
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            />
            <textarea
              required
              value={form.purpose}
              onChange={event =>
                setForm({ ...form, purpose: event.target.value })
              }
              placeholder="Specific operational purpose"
              className="min-h-24 rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
            <textarea
              value={form.memorySummary}
              onChange={event =>
                setForm({ ...form, memorySummary: event.target.value })
              }
              placeholder="Short retained context (no secrets)"
              className="min-h-20 rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
            <input
              value={form.skillKeys}
              onChange={event =>
                setForm({ ...form, skillKeys: event.target.value })
              }
              placeholder="Skill keys, comma-separated"
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            />
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Allowed actions
              </p>
              <div className="flex flex-wrap gap-2">
                {(["prepare", "validate", "route", "draft"] as const).map(
                  action => (
                    <Button
                      type="button"
                      key={action}
                      size="sm"
                      variant={
                        form.allowedActions.includes(action)
                          ? "default"
                          : "outline"
                      }
                      onClick={() =>
                        setForm({
                          ...form,
                          allowedActions: form.allowedActions.includes(action)
                            ? form.allowedActions.filter(
                                value => value !== action
                              )
                            : [...form.allowedActions, action],
                        })
                      }
                    >
                      {action}
                    </Button>
                  )
                )}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Channel scope
              </p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    "ebay",
                    "google_merchant",
                    "facebook_marketplace",
                    "mercari",
                    "poshmark",
                  ] as const
                ).map(channel => (
                  <Button
                    type="button"
                    key={channel}
                    size="sm"
                    variant={
                      form.channelScope.includes(channel)
                        ? "default"
                        : "outline"
                    }
                    onClick={() =>
                      setForm({
                        ...form,
                        channelScope: form.channelScope.includes(channel)
                          ? form.channelScope.filter(value => value !== channel)
                          : [...form.channelScope, channel],
                      })
                    }
                  >
                    {channel.replace("_", " ")}
                  </Button>
                ))}
              </div>
            </div>
            <Button
              disabled={
                create.isPending ||
                !form.allowedActions.length ||
                !form.channelScope.length
              }
              className="mt-2 gap-2"
            >
              {create.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}{" "}
              Create disabled profile
            </Button>
            {create.error ? (
              <p className="text-sm text-destructive">{create.error.message}</p>
            ) : null}
          </div>
        </form>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Profile registry</h2>
            <Badge variant="outline">
              {profiles.data?.length ?? 0} profiles
            </Badge>
          </div>
          {profiles.isLoading ? (
            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading profiles
            </div>
          ) : profiles.data?.length ? (
            <div className="mt-5 space-y-3">
              {profiles.data.map(profile => (
                <div
                  key={profile.id}
                  className="rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{profile.name}</p>
                      <p className="mt-1 text-sm leading-5 text-muted-foreground">
                        {profile.purpose}
                      </p>
                    </div>
                    <Badge variant="secondary">Disabled</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/20 p-5 text-sm leading-6 text-muted-foreground">
              Create a narrowly scoped profile to keep each approved use case
              accountable and reviewable.
            </div>
          )}
        </div>
      </section>
    </OperationsPage>
  );
}
