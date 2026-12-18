import { useState, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient, queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Plus,
  Save,
  Eye,
  Upload,
  ArrowUp,
  ArrowDown,
  Trash2,
  LogOut,
  ArrowUpRight,
  X,
  Check,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  getAdminPortfolio,
  managePortfolio,
  type ManagementInput,
} from "@/lib/portfolio.functions";
import {
  type SiteContent,
  type EntryInput,
  siteSchema,
  uploadAllowed,
} from "@/lib/portfolio-content";
import { PortfolioPage } from "./PortfolioPage";
export const adminQuery = queryOptions({
  queryKey: ["admin-portfolio"],
  queryFn: () => getAdminPortfolio(),
  staleTime: 0,
});
const groups: Record<string, (keyof SiteContent)[]> = {
  Hero: [
    "name",
    "identity",
    "location",
    "company",
    "headline",
    "introduction",
    "primaryLabel",
    "primaryLink",
    "secondaryLabel",
    "secondaryLink",
  ],
  About: ["aboutTitle", "about", "vision", "profilePath"],
  Impact: ["people", "peopleLabel", "companies", "companiesLabel", "impactText"],
  Work: [
    "projectTitle",
    "projectIntro",
    "projectEmpty",
    "collaborationTitle",
    "collaborationIntro",
    "collaborationEmpty",
  ],
  Training: ["trainingTitle", "trainingText"],
  Feedback: ["feedbackTitle", "feedbackIntro", "feedbackEmpty"],
  Contact: ["contactTitle", "contactIntro", "copyright"],
  SEO: ["seoTitle", "seoDescription"],
};
function label(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (v) => v.toUpperCase());
}
function blankEntry(kind: "project" | "collaboration"): EntryInput {
  return {
    kind,
    title: "",
    description: "",
    category: "",
    tags: [],
    image_path: "",
    link: "",
    case_study: "",
    featured: false,
    published: false,
    sort_order: 0,
  };
}
export function AdminDashboard() {
  const { data } = useSuspenseQuery(adminQuery);
  const [content, setContent] = useState(data.content);
  const [tab, setTab] = useState("Content");
  const [group, setGroup] = useState("Hero");
  const [editing, setEditing] = useState<EntryInput | null>(null);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [failure, setFailure] = useState(false);
  const [profile, setProfile] = useState({
    display_name: data.profile.display_name,
    avatar_path: data.profile.avatar_path,
    preferences: data.profile.preferences,
  });
  const [messageFilter, setMessageFilter] = useState("all");
  const manage = useServerFn(managePortfolio);
  const query = useQueryClient();
  const navigate = useNavigate();
  async function mutate(input: ManagementInput, message = "Changes saved.") {
    setBusy(true);
    setStatus("");
    try {
      await manage({ data: input });
      setFailure(false);
      setStatus(message);
      await query.invalidateQueries({ queryKey: ["admin-portfolio"] });
      await query.invalidateQueries({ queryKey: ["portfolio"] });
      return true;
    } catch (error) {
      setFailure(true);
      setStatus(error instanceof Error ? error.message : "Could not save changes.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function upload(
    event: ChangeEvent<HTMLInputElement>,
    target: "profile" | "entry" | "avatar",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!uploadAllowed(file.type, file.size)) {
      setFailure(true);
      setStatus("Choose a JPEG, PNG, or WebP image up to 5 MB.");
      return;
    }
    setBusy(true);
    const extension =
      file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `${target}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from("portfolio-media")
      .upload(path, file, { contentType: file.type });
    setBusy(false);
    if (error) {
      setFailure(true);
      setStatus("Image upload failed. Please try again.");
      return;
    }
    if (target === "profile") setContent((c) => ({ ...c, profilePath: path }));
    else if (target === "avatar") setProfile((p) => ({ ...p, avatar_path: path }));
    else setEditing((e) => (e ? { ...e, image_path: path } : e));
    setFailure(false);
    setStatus("Image uploaded. Save your changes to use it.");
    event.target.value = "";
  }
  async function saveContent(publish: boolean) {
    const parsed = siteSchema.safeParse(content);
    if (!parsed.success) {
      setFailure(true);
      setStatus(parsed.error.issues[0]?.message ?? "Check the content fields.");
      return;
    }
    await mutate(
      { action: "saveContent", content: parsed.data, publish },
      publish
        ? "Website published. Changes are now live."
        : "Draft saved. Public website is unchanged.",
    );
  }
  const entries = data.entries.filter(
    (e) => e.kind === (tab === "Projects" ? "project" : "collaboration"),
  );
  const tabs = ["Content", "Projects", "Collaborations", "Feedback", "Enquiries", "Profile"];
  return (
    <main className="admin-layout">
      <header className="admin-header">
        <div>
          <Link to="/" className="wordmark">
            <span className="brand-glyph">↗</span>
            {data.content.name}
          </Link>
          <p className="mt-2 text-xs text-muted-foreground">Portfolio management</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/">
              View website
              <ArrowUpRight />
            </Link>
          </Button>
          <Button
            variant="ghost"
            onClick={async () => {
              await supabase.auth.signOut();
              await navigate({ to: "/auth" });
            }}
          >
            <LogOut />
            Sign out
          </Button>
        </div>
      </header>
      <nav className="admin-tabs" aria-label="Dashboard sections">
        {tabs.map((t) => (
          <Button
            key={t}
            variant={tab === t ? "default" : "ghost"}
            onClick={() => {
              setTab(t);
              setStatus("");
            }}
          >
            {t}
            {t === "Feedback" &&
              data.messages.filter((m) => m.kind === "feedback" && m.status === "pending").length >
                0 && (
                <span>
                  {
                    data.messages.filter((m) => m.kind === "feedback" && m.status === "pending")
                      .length
                  }
                </span>
              )}
          </Button>
        ))}
      </nav>
      {status && (
        <p
          role={failure ? "alert" : "status"}
          className={`form-status mb-5 ${failure ? "error" : ""}`}
        >
          {status}
        </p>
      )}
      {tab === "Content" && (
        <>
          <div className="section-heading-row">
            <h1 className="text-2xl">Website content</h1>
            <select
              className="portfolio-input max-w-64"
              aria-label="Content section"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              {Object.keys(groups).map((g) => (
                <option key={g}>{g}</option>
              ))}
              <option>Expertise</option>
              <option>Navigation & sections</option>
              <option>Social links</option>
              <option>3D experience</option>
            </select>
          </div>
          <div className="admin-editor">
            {(groups[group] ?? []).map((key) => (
              <div key={key} className="admin-field">
                <label htmlFor={`content-${key}`}>{label(key)}</label>
                {typeof content[key] === "number" ? (
                  <input
                    id={`content-${key}`}
                    className="portfolio-input"
                    type="number"
                    min={0}
                    value={String(content[key])}
                    onChange={(e) => setContent((c) => ({ ...c, [key]: Number(e.target.value) }))}
                  />
                ) : (
                  <textarea
                    id={`content-${key}`}
                    className="portfolio-input"
                    rows={
                      [
                        "about",
                        "vision",
                        "introduction",
                        "trainingText",
                        "seoDescription",
                      ].includes(key)
                        ? 4
                        : 2
                    }
                    value={String(content[key])}
                    onChange={(e) => setContent((c) => ({ ...c, [key]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>
          {group === "About" && (
            <label className="flex gap-2 text-sm items-center mt-5 cursor-pointer">
              <Upload className="size-4 text-primary" />
              Upload profile image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void upload(e, "profile")}
                disabled={busy}
                className="portfolio-input max-w-xs"
              />
            </label>
          )}
          {group === "Training" && (
            <div className="admin-field mt-5">
              <label>Training topics — one per line</label>
              <textarea
                className="portfolio-input"
                rows={6}
                value={content.trainingTopics.join("\n")}
                onChange={(e) =>
                  setContent((c) => ({ ...c, trainingTopics: e.target.value.split("\n") }))
                }
              />
            </div>
          )}
          {group === "Expertise" && (
            <>
              {content.expertise.map((e, i) => (
                <div key={i} className="admin-item admin-editor">
                  <div className="admin-field">
                    <label>Area title</label>
                    <input
                      className="portfolio-input"
                      value={e.title}
                      onChange={(event) =>
                        setContent((c) => ({
                          ...c,
                          expertise: c.expertise.map((x, n) =>
                            n === i ? { ...x, title: event.target.value } : x,
                          ),
                        }))
                      }
                    />
                    <label>Technology tags — comma separated</label>
                    <input
                      className="portfolio-input"
                      value={e.tags.join(", ")}
                      onChange={(event) =>
                        setContent((c) => ({
                          ...c,
                          expertise: c.expertise.map((x, n) =>
                            n === i
                              ? { ...x, tags: event.target.value.split(",").map((v) => v.trim()) }
                              : x,
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Description</label>
                    <textarea
                      className="portfolio-input"
                      value={e.description}
                      onChange={(event) =>
                        setContent((c) => ({
                          ...c,
                          expertise: c.expertise.map((x, n) =>
                            n === i ? { ...x, description: event.target.value } : x,
                          ),
                        }))
                      }
                    />
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm("Remove this expertise area?"))
                          setContent((c) => ({
                            ...c,
                            expertise: c.expertise.filter((_, n) => n !== i),
                          }));
                      }}
                    >
                      <Trash2 />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                className="mt-4"
                onClick={() =>
                  setContent((c) => ({
                    ...c,
                    expertise: [...c.expertise, { title: "", description: "", tags: [] }],
                  }))
                }
              >
                <Plus />
                Add expertise area
              </Button>
            </>
          )}
          {group === "Navigation & sections" && (
            <>
              {content.sections.map((s, i) => (
                <div className="admin-item flex gap-4 items-center flex-wrap" key={s.id}>
                  <label className="flex gap-2 text-sm items-center">
                    <input
                      type="checkbox"
                      checked={s.visible}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          sections: c.sections.map((x) =>
                            x.id === s.id ? { ...x, visible: e.target.checked } : x,
                          ),
                        }))
                      }
                    />
                    {label(s.id)}
                  </label>
                  <input
                    aria-label={`${s.id} navigation label`}
                    className="portfolio-input max-w-56"
                    value={s.label}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        sections: c.sections.map((x) =>
                          x.id === s.id ? { ...x, label: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Move section up"
                    disabled={i === 0}
                    onClick={() =>
                      setContent((c) => {
                        const a = [...c.sections];
                        const prev = a[i - 1];
                        if (!prev) return c;
                        a[i - 1] = s;
                        a[i] = prev;
                        return { ...c, sections: a };
                      })
                    }
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Move section down"
                    disabled={i === content.sections.length - 1}
                    onClick={() =>
                      setContent((c) => {
                        const a = [...c.sections];
                        const next = a[i + 1];
                        if (!next) return c;
                        a[i + 1] = s;
                        a[i] = next;
                        return { ...c, sections: a };
                      })
                    }
                  >
                    <ArrowDown />
                  </Button>
                </div>
              ))}
            </>
          )}
          {group === "Social links" && (
            <>
              {content.socials.map((s, i) => (
                <div key={i} className="admin-item flex gap-3 items-center flex-wrap">
                  <input
                    aria-label="Social label"
                    className="portfolio-input max-w-44"
                    value={s.label}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        socials: c.socials.map((x, n) =>
                          n === i ? { ...x, label: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                  <input
                    aria-label="Social URL"
                    className="portfolio-input max-w-lg"
                    value={s.url}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        socials: c.socials.map((x, n) =>
                          n === i ? { ...x, url: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Remove social link"
                    onClick={() => {
                      if (confirm("Remove this social link?"))
                        setContent((c) => ({ ...c, socials: c.socials.filter((_, n) => n !== i) }));
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                className="mt-5"
                onClick={() =>
                  setContent((c) => ({ ...c, socials: [...c.socials, { label: "", url: "" }] }))
                }
              >
                <Plus />
                Add social link
              </Button>
            </>
          )}
          {group === "3D experience" && (
            <div className="grid gap-6 max-w-sm">
              <label className="flex gap-3 items-center">
                <input
                  type="checkbox"
                  checked={content.sceneEnabled}
                  onChange={(e) => setContent((c) => ({ ...c, sceneEnabled: e.target.checked }))}
                />
                Enable interactive 3D
              </label>
              <label className="admin-field">
                <span>Visual intensity — {content.sceneIntensity.toFixed(1)}</span>
                <input
                  type="range"
                  min={0.2}
                  max={1.5}
                  step={0.1}
                  value={content.sceneIntensity}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, sceneIntensity: Number(e.target.value) }))
                  }
                />
              </label>
            </div>
          )}
          <div className="sticky-save">
            <Button disabled={busy} onClick={() => void saveContent(false)} variant="outline">
              <Save />
              Save draft
            </Button>
            <Button disabled={busy} onClick={() => setPreview(true)} variant="ghost">
              <Eye />
              Preview
            </Button>
            <Button disabled={busy} onClick={() => void saveContent(true)}>
              <Check />
              Publish website
            </Button>
          </div>
        </>
      )}
      {(tab === "Projects" || tab === "Collaborations") && (
        <>
          <div className="section-heading-row">
            <h1 className="text-2xl">{tab}</h1>
            <Button
              onClick={() =>
                setEditing({
                  ...blankEntry(tab === "Projects" ? "project" : "collaboration"),
                  sort_order: entries.length,
                })
              }
            >
              <Plus />
              Add {tab === "Projects" ? "project" : "collaboration"}
            </Button>
          </div>
          {entries.length === 0 && (
            <p className="text-muted-foreground py-12">
              No entries yet. Add your real work when you’re ready.
            </p>
          )}
          {entries.map((e) => (
            <article className="admin-item" key={e.id}>
              <div className="flex items-center justify-between gap-5 flex-wrap">
                <div>
                  <h2 className="text-xl">{e.title}</h2>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {e.published ? "Published" : "Draft"}
                    {e.featured ? " · Featured" : ""} · Order {e.sort_order}
                  </p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setEditing({ ...e, kind: e.kind === "project" ? "project" : "collaboration" })
                    }
                  >
                    <Pencil />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      void mutate({
                        action: "saveEntry",
                        entry: {
                          ...e,
                          kind: e.kind === "project" ? "project" : "collaboration",
                          published: !e.published,
                        },
                      })
                    }
                  >
                    {e.published ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    variant="ghost"
                    title="Move up"
                    size="icon"
                    disabled={busy}
                    onClick={() =>
                      void mutate({
                        action: "saveEntry",
                        entry: {
                          ...e,
                          kind: e.kind === "project" ? "project" : "collaboration",
                          sort_order: e.sort_order - 1,
                        },
                      })
                    }
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    title="Move down"
                    size="icon"
                    disabled={busy}
                    onClick={() =>
                      void mutate({
                        action: "saveEntry",
                        entry: {
                          ...e,
                          kind: e.kind === "project" ? "project" : "collaboration",
                          sort_order: e.sort_order + 1,
                        },
                      })
                    }
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    variant="ghost"
                    title="Delete entry"
                    size="icon"
                    disabled={busy}
                    onClick={() => {
                      if (confirm(`Delete ${e.title}? This cannot be undone.`))
                        void mutate({ action: "deleteEntry", id: e.id });
                    }}
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </>
      )}
      {(tab === "Feedback" || tab === "Enquiries") && (
        <>
          <div className="section-heading-row">
            <h1 className="text-2xl">{tab}</h1>
            <select
              className="portfolio-input max-w-48"
              aria-label="Message status filter"
              value={messageFilter}
              onChange={(e) => setMessageFilter(e.target.value)}
            >
              {["all", "pending", "approved", "rejected", "hidden", "read"].map((s) => (
                <option key={s} value={s}>
                  {label(s)}
                </option>
              ))}
            </select>
          </div>
          {data.messages
            .filter(
              (m) =>
                m.kind === (tab === "Feedback" ? "feedback" : "enquiry") &&
                (messageFilter === "all" || m.status === messageFilter),
            )
            .map((m) => (
              <article className="admin-item" key={m.id}>
                <div className="flex justify-between gap-4 flex-wrap">
                  <h2 className="text-lg">
                    {m.name} <span className="text-muted-foreground text-xs">{m.organization}</span>
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {new Date(m.created_at).toLocaleDateString()} · {m.status}
                  </span>
                </div>
                <p className="mt-3 text-sm whitespace-pre-line leading-7">{m.message}</p>
                <p className="text-xs text-muted-foreground mt-3">
                  {m.email}
                  {m.kind === "feedback"
                    ? ` · Publication consent: ${m.consent ? "Yes" : "No"}`
                    : ` · ${m.enquiry_type}`}
                </p>
                <div className="flex gap-2 mt-5 flex-wrap">
                  {m.kind === "feedback" ? (
                    <>
                      <Button
                        size="sm"
                        disabled={busy || !m.consent || m.status === "approved"}
                        onClick={() =>
                          void mutate({ action: "messageStatus", id: m.id, status: "approved" })
                        }
                      >
                        <Check />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          void mutate({ action: "messageStatus", id: m.id, status: "rejected" })
                        }
                      >
                        <X />
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy}
                        onClick={() =>
                          void mutate({ action: "messageStatus", id: m.id, status: "hidden" })
                        }
                      >
                        Hide
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          void mutate({ action: "messageStatus", id: m.id, status: "read" })
                        }
                      >
                        Mark read
                      </Button>
                      {m.email && (
                        <Button asChild size="sm">
                          <a href={`mailto:${m.email}`}>
                            Reply
                            <ArrowUpRight />
                          </a>
                        </Button>
                      )}
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Permanently delete this message?"))
                        void mutate({ action: "deleteMessage", id: m.id });
                    }}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          {!data.messages.some((m) => m.kind === (tab === "Feedback" ? "feedback" : "enquiry")) && (
            <p className="text-muted-foreground py-12">No {tab.toLowerCase()} received yet.</p>
          )}
        </>
      )}
      {tab === "Profile" && (
        <>
          <h1 className="text-2xl mb-8">Your admin profile</h1>
          <div className="admin-editor">
            <label className="admin-field">
              <span>Display name</span>
              <input
                className="portfolio-input"
                value={profile.display_name}
                onChange={(e) => setProfile((p) => ({ ...p, display_name: e.target.value }))}
              />
            </label>
            <label className="admin-field">
              <span>Avatar image</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="portfolio-input"
                onChange={(e) => void upload(e, "avatar")}
              />
              <span className="text-xs text-muted-foreground break-all">{profile.avatar_path}</span>
            </label>
          </div>
          <Button
            className="mt-8"
            disabled={busy}
            onClick={() =>
              void mutate({
                action: "saveProfile",
                display_name: profile.display_name,
                avatar_path: profile.avatar_path,
                preferences: {},
              })
            }
          >
            <Save />
            Save profile
          </Button>
        </>
      )}
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-w-[95vw] h-[90vh] overflow-auto p-0">
          <DialogTitle className="px-6 pt-6">Draft preview</DialogTitle>
          <PortfolioPage preview={content} />
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-auto">
          <DialogTitle>
            {editing?.id ? "Edit" : "Add"} {editing?.kind}
          </DialogTitle>
          {editing && (
            <form
              className="admin-editor"
              onSubmit={async (event) => {
                event.preventDefault();
                if (await mutate({ action: "saveEntry", entry: editing })) setEditing(null);
              }}
            >
              {(
                ["title", "description", "category", "link", "case_study", "image_path"] as const
              ).map((key) => (
                <label className="admin-field" key={key}>
                  <span>{label(key.replaceAll("_", " "))}</span>
                  {key === "description" || key === "case_study" ? (
                    <textarea
                      className="portfolio-input"
                      value={editing[key]}
                      required={key === "description"}
                      onChange={(e) => setEditing((v) => (v ? { ...v, [key]: e.target.value } : v))}
                    />
                  ) : (
                    <input
                      className="portfolio-input"
                      value={editing[key]}
                      required={key === "title"}
                      onChange={(e) => setEditing((v) => (v ? { ...v, [key]: e.target.value } : v))}
                    />
                  )}
                </label>
              ))}
              <label className="admin-field">
                <span>Tags — comma separated</span>
                <input
                  className="portfolio-input"
                  value={editing.tags.join(", ")}
                  onChange={(e) =>
                    setEditing((v) =>
                      v ? { ...v, tags: e.target.value.split(",").map((s) => s.trim()) } : v,
                    )
                  }
                />
              </label>
              <label className="admin-field">
                <span>Image — JPEG, PNG, WebP, max 5 MB</span>
                <input
                  className="portfolio-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void upload(e, "entry")}
                />
              </label>
              <label className="admin-field">
                <span>Display order</span>
                <input
                  className="portfolio-input"
                  type="number"
                  value={editing.sort_order}
                  onChange={(e) =>
                    setEditing((v) => (v ? { ...v, sort_order: Number(e.target.value) } : v))
                  }
                />
              </label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) =>
                      setEditing((v) => (v ? { ...v, featured: e.target.checked } : v))
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) =>
                      setEditing((v) => (v ? { ...v, published: e.target.checked } : v))
                    }
                  />
                  Published
                </label>
              </div>
              <Button type="submit" disabled={busy}>
                <Save />
                Save entry
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
