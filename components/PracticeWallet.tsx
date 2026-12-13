"use client";

/**
 * A practice wallet: make one, back it up, receive, send, and meet a scam, with nothing real at stake.
 * The words are deliberately unusable: every one has nine or more letters, and the standard
 * BIP 39 list stops at eight, so no real wallet will accept them. Addresses use a "practice"
 * prefix with a real bech32 checksum, so a mistyped one fails just as it would for real.
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { IconArrowRight, IconCheck } from "@/components/icons";
import { chip } from "@/components/figures/kit";

/* ------------------------------ practice words ------------------------------ */

const WORDS = [
  "adventure", "afternoon", "blueberry", "bookshelf", "buttercup", "butterfly", "chameleon", "chocolate",
  "cornflower", "cranberry", "crocodile", "dandelion", "dragonfly", "driftwood", "earthworm", "evergreen",
  "fireplace", "fireworks", "gingerbread", "goldfinch", "gooseberry", "grapefruit", "grasshopper", "harmonica",
  "honeycomb", "hurricane", "jellyfish", "kingfisher", "lighthouse", "limestone", "marmalade", "moonlight",
  "nightfall", "nightingale", "orchestra", "paintbrush", "peppermint", "pineapple", "porcupine", "quicksand",
  "raspberry", "riverbank", "sandcastle", "saxophone", "scarecrow", "snowflake", "spaceship", "starlight",
  "strawberry", "sunflower", "sweetcorn", "tablecloth", "tangerine", "telescope", "thunderstorm", "toothbrush",
  "trampoline", "wallpaper", "waterfall", "watermelon", "wheelbarrow", "whirlwind", "wildflower", "woodpecker",
  "xylophone",
].filter((w) => w.length >= 9); // the guarantee that makes them useless in a real wallet

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ------------------------------ bech32, for practice addresses ------------------------------ */

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const HRP = "practice";

function polymod(values: number[]) {
  const GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
  let chk = 1;
  for (const v of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= GEN[i];
  }
  return chk >>> 0;
}
const expand = (hrp: string) => [...[...hrp].map((c) => c.charCodeAt(0) >> 5), 0, ...[...hrp].map((c) => c.charCodeAt(0) & 31)];

function makeAddress(): string {
  const data = Array.from({ length: 32 }, () => Math.floor(Math.random() * 32));
  data[0] = 0;
  const mod = polymod([...expand(HRP), ...data, 0, 0, 0, 0, 0, 0]) ^ 1;
  const check = Array.from({ length: 6 }, (_, i) => (mod >>> (5 * (5 - i))) & 31);
  return `${HRP}1${[...data, ...check].map((d) => CHARSET[d]).join("")}`;
}

function addressValid(addr: string) {
  const a = addr.trim().toLowerCase();
  const pos = a.lastIndexOf("1");
  if (pos < 1 || a.slice(0, pos) !== HRP || a.length - pos < 8) return false;
  const data = [...a.slice(pos + 1)].map((c) => CHARSET.indexOf(c));
  if (data.some((d) => d < 0)) return false;
  return polymod([...expand(HRP), ...data]) === 1;
}

/** The kind of slip a person makes copying by hand: one character swapped for a lookalike. */
function handCopy(addr: string): string {
  const swaps: Record<string, string> = { q: "g", g: "q", "5": "s", s: "5", "0": "o", z: "2", "2": "z", l: "1", "7": "t", t: "7" };
  const body = HRP.length + 1;
  const spots = [...addr].map((c, i) => (i > body + 4 && i < addr.length - 3 && swaps[c] ? i : -1)).filter((i) => i >= 0);
  const i = spots.length ? spots[Math.floor(spots.length / 2)] : body + 6;
  const c = addr[i];
  return addr.slice(0, i) + (swaps[c] ?? (c === "x" ? "y" : "x")) + addr.slice(i + 1);
}

/** Addresses must show every character as typed: no "8x6" turning into a times sign. */
const ADDR = "[font-variant-ligatures:no-contextual]";

const short = (a: string) => `${a.slice(0, HRP.length + 5)}…${a.slice(-6)}`;
const sats = (n: number) => n.toLocaleString("en-GB");

/* ------------------------------ the steps ------------------------------ */

const STEPS = ["Make", "Back up", "Receive", "Send", "Stay safe"] as const;
const CHECK_AT = [2, 6, 10]; // words 3, 7 and 11
const RECEIVED = 50_000;
const SEND_AMOUNT = 20_000;
const FEES = [
  { id: "fast", label: "Fast", rate: 20, wait: "next block, about 10 min" },
  { id: "normal", label: "Normal", rate: 8, wait: "within an hour or so" },
  { id: "slow", label: "Slow", rate: 2, wait: "hours, maybe longer" },
] as const;
const VBYTES = 141; // a typical one-input, two-output payment

type Tx = { label: string; amount: number; confs: number };

export function PracticeWallet() {
  const [step, setStep] = useState(0);
  const [words, setWords] = useState<string[]>([]);
  const [myAddress, setMyAddress] = useState("");
  const [friendAddress, setFriendAddress] = useState("");

  const [picked, setPicked] = useState<Record<number, string>>({});
  const [txs, setTxs] = useState<Tx[]>([]);
  const [typed, setTyped] = useState("");
  const [fee, setFee] = useState<(typeof FEES)[number]["id"]>("normal");
  const [scam, setScam] = useState<"ask" | "gave" | "refused">("ask");
  const [drained, setDrained] = useState(false);

  const head = useRef<HTMLHeadingElement>(null);

  const fresh = () => {
    setWords(shuffle(WORDS).slice(0, 12));
    setMyAddress(makeAddress());
    const friend = makeAddress();
    setFriendAddress(friend);
    setTyped(handCopy(friend));
    setPicked({});
    setTxs([]);
    setFee("normal");
    setScam("ask");
    setDrained(false);
  };
  // Random words only on the client, so the server and first paint agree.
  useEffect(fresh, []);

  // Confirmations tick in, one "block" every couple of seconds.
  const pending = txs.some((t) => t.confs < 3);
  useEffect(() => {
    if (!pending) return;
    const id = setInterval(() => setTxs((xs) => xs.map((t) => (t.confs < 3 ? { ...t, confs: t.confs + 1 } : t))), 1800);
    return () => clearInterval(id);
  }, [pending]);

  const go = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => head.current?.focus({ preventScroll: true }));
    head.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  // Like a real wallet: money out leaves the balance at once; money in counts once it confirms.
  const confirmed = txs.filter((t) => t.confs > 0 || t.amount < 0).reduce((n, t) => n + t.amount, 0);
  const unconfirmed = txs.filter((t) => t.confs === 0 && t.amount > 0).reduce((n, t) => n + t.amount, 0);
  const balance = drained ? 0 : confirmed;

  const options = useMemo(() => {
    if (!words.length) return {} as Record<number, string[]>;
    return Object.fromEntries(
      CHECK_AT.map((i) => {
        const decoys = shuffle(words.filter((_, j) => j !== i)).slice(0, 3);
        return [i, shuffle([words[i], ...decoys])];
      }),
    ) as Record<number, string[]>;
  }, [words]);
  const backedUp = CHECK_AT.every((i) => picked[i] === words[i]);

  const typedValid = addressValid(typed);
  const typedMatches = typed.trim().toLowerCase() === friendAddress;
  const feeSats = FEES.find((f) => f.id === fee)!.rate * VBYTES;
  const sent = txs.some((t) => t.amount < 0);

  const copy = {
    0: {
      title: "Make a wallet",
      body: "A new wallet starts as twelve words. Every key and address it will ever use is worked out from them, so they are the whole backup. Write them down in order.",
      topic: ["seed-phrase", "Seed phrases"],
    },
    1: {
      title: "Back it up",
      body: "Wallets check you really wrote the words down before letting you go on. Pick the right word for each position.",
      topic: ["lost-keys", "Losing your keys"],
    },
    2: {
      title: "Receive",
      body: "Give out your address to get paid. The payment shows at once, but it only counts once a block includes it. Each new block on top is another confirmation.",
      topic: ["bitcoin-address", "Addresses"],
    },
    3: {
      title: "Send",
      body: "A friend reads you their address and you copy it by hand. The checksum built into every address catches the slip. Then choose how much fee to offer.",
      topic: ["send-bitcoin", "Sending bitcoin"],
    },
    4: {
      title: "Stay safe",
      body: "A message arrives. This is the moment most people lose their bitcoin, so decide what you'd do.",
      topic: ["bitcoin-scams", "Scams"],
    },
  }[step]!;

  return (
    <section className="mx-auto max-w-[1400px] scroll-mt-20 px-4 pb-16 pt-14 md:px-8 md:pt-20">
      <p className="kicker text-accent">Play</p>
      <h1 className="display mt-3 text-[clamp(2rem,5vw,3.75rem)] leading-[1]">Practice wallet.</h1>
      <p className="mt-5 max-w-[52ch] text-pretty text-[1.125rem] leading-[1.5] text-ink-2">
        Make a wallet, back it up, receive, send, and meet a scam. Practice sats, practice words: no real wallet will
        accept either.
      </p>

      <ol aria-label="Steps" className="mt-10 grid grid-cols-5 gap-1">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className={`block h-1 ${i < step ? "bg-ink" : i === step ? "bg-accent" : "bg-rule"}`} />
            <span className={`mt-2 block truncate text-[12px] md:text-[13px] ${i === step ? "text-ink" : "text-ink-3"}`}>
              <span className="font-sans tabular-nums">{i + 1}</span>
              <span className="hidden sm:inline"> {s}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_26rem] lg:gap-16">
        <div key={step} className="settle min-w-0">
          <p className="meta text-ink-3">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 ref={head} tabIndex={-1} className="mt-2 scroll-mt-28 text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] outline-none">
            {copy.title}
          </h2>
          <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.55] text-ink-2">{copy.body}</p>
          <Link href={`/topics/${copy.topic[0]}`} className="group mt-5 inline-flex items-center gap-2 text-[15px] underline decoration-rule underline-offset-[6px] hover:decoration-ink">
            Read: {copy.topic[1]} <IconArrowRight className="arrow" />
          </Link>
        </div>

        {/* The wallet itself */}
        <div className="min-w-0 border-2 border-rule bg-paper-2">
          <div className="flex items-baseline justify-between gap-3 border-b-2 border-rule px-5 py-4">
            <span className="meta text-ink-3">Practice wallet</span>
            {step >= 2 && (
              <span className="text-right">
                <span className="block font-sans tabular-nums text-[20px] font-semibold">{sats(balance)} sats</span>
                {unconfirmed > 0 && !drained && (
                  <span className="block font-sans tabular-nums text-[12px] text-ink-3">+{sats(unconfirmed)} pending</span>
                )}
              </span>
            )}
          </div>

          <div className="p-5">
            {step === 0 && (
              <>
                <ol className="grid grid-cols-2 gap-x-4 gap-y-2 bg-paper p-4 sm:grid-cols-3 lg:grid-cols-2">
                  {words.map((w, i) => (
                    <li key={i} className="min-w-0 truncate font-sans text-[14px]">
                      <span className="mr-2 inline-block w-4 text-right tabular-nums text-ink-3">{i + 1}</span>
                      {w}
                    </li>
                  ))}
                </ol>
                <p className="mt-3 text-[13px] leading-snug text-ink-3">
                  For a real wallet: paper, in order, kept offline. Never a photo, never typed into a website.
                </p>
                <button type="button" onClick={() => go(1)} className="press group mt-5 flex w-full items-center justify-center gap-2 bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom">
                  I've written them down <IconArrowRight className="arrow" />
                </button>
              </>
            )}

            {step === 1 && (
              <>
                <div className="space-y-5">
                  {CHECK_AT.map((i) => {
                    const choice = picked[i];
                    const right = choice === words[i];
                    return (
                      <fieldset key={i}>
                        <legend className="text-[14px] font-medium">Word {i + 1}</legend>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          {options[i]?.map((w) => (
                            <button
                              key={w}
                              type="button"
                              aria-pressed={choice === w}
                              onClick={() => setPicked((p) => ({ ...p, [i]: w }))}
                              className={`${chip} truncate border-rule bg-paper text-left ${
                                choice === w && !right ? "aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent" : ""
                              }`}
                            >
                              {w}
                            </button>
                          ))}
                        </div>
                        {choice && !right && (
                          <p className="mt-1.5 text-[13px] text-accent" role="status">
                            Not that one. Check your list.
                          </p>
                        )}
                      </fieldset>
                    );
                  })}
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <button type="button" onClick={() => go(0)} className="text-[14px] text-ink-2 underline decoration-rule underline-offset-4 hover:text-ink">
                    See the words again
                  </button>
                  <button
                    type="button"
                    disabled={!backedUp}
                    onClick={() => go(2)}
                    className="press group flex items-center gap-2 bg-ink px-5 py-3 text-[15px] font-medium text-paper bloom disabled:pointer-events-none disabled:opacity-30"
                  >
                    Continue <IconArrowRight className="arrow" />
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <p className="meta text-ink-3">Your address</p>
                <p className={`mt-2 break-all bg-paper p-3 font-sans text-[14px] leading-relaxed ${ADDR}`}>{myAddress}</p>
                {txs.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setTxs([{ label: "From a friend", amount: RECEIVED, confs: 0 }])}
                    className="press mt-4 w-full border-2 border-ink px-4 py-2.5 text-[15px] font-medium bloom"
                  >
                    Ask a friend to send {sats(RECEIVED)} sats
                  </button>
                ) : (
                  <TxList txs={txs} />
                )}
                <button
                  type="button"
                  disabled={!txs.length || txs[0].confs < 1}
                  onClick={() => go(3)}
                  className="press group mt-5 flex w-full items-center justify-center gap-2 bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom disabled:pointer-events-none disabled:opacity-30"
                >
                  {txs.length && txs[0].confs < 1 ? "Waiting for a block…" : "Continue"} <IconArrowRight className="arrow" />
                </button>
              </>
            )}

            {step === 3 && (
              <>
                {!sent ? (
                  <>
                    <p className="text-[14px] leading-snug">
                      Your friend's address, read out: <span className={`break-all font-sans ${ADDR}`}>{friendAddress}</span>
                    </p>
                    <label htmlFor="pay-to" className="meta mt-4 block text-ink-3">
                      Pay to
                    </label>
                    <textarea
                      id="pay-to"
                      rows={2}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoCorrect="off"
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      aria-invalid={!typedValid}
                      aria-describedby="pay-to-check"
                      className={`mt-2 block w-full resize-none break-all border-2 bg-paper p-3 font-sans text-[16px] leading-snug outline-none focus-visible:border-ink ${ADDR} ${
                        typedValid ? "border-rule" : "border-accent"
                      }`}
                    />
                    <p id="pay-to-check" role="status" className={`mt-2 text-[13px] leading-snug ${typedValid ? "" : "text-accent"}`}>
                      {typedValid
                        ? typedMatches
                          ? "Checksum matches."
                          : "Valid, but not the address you were given."
                        : "This address fails its checksum, so the wallet won't send. One character is off."}
                    </p>
                    {!typedValid && (
                      <button type="button" onClick={() => setTyped(friendAddress)} className={`${chip} mt-2 border-rule bg-paper`}>
                        Paste it instead
                      </button>
                    )}

                    <fieldset className="mt-6" disabled={!typedMatches}>
                      <legend className="meta text-ink-3">Fee for {sats(SEND_AMOUNT)} sats</legend>
                      <div className="mt-2 space-y-1.5">
                        {FEES.map((f) => (
                          <label
                            key={f.id}
                            className="flex cursor-pointer items-baseline justify-between gap-3 border-2 border-rule bg-paper px-3 py-2.5 has-checked:border-ink has-disabled:cursor-default has-disabled:opacity-40"
                          >
                            <span className="flex items-baseline gap-2.5">
                              <input type="radio" name="fee" value={f.id} checked={fee === f.id} onChange={() => setFee(f.id)} className="accent-[var(--accent)]" />
                              <span>
                                <span className="text-[14px] font-medium">{f.label}</span>
                                <span className="block text-[12px] text-ink-3">{f.wait}</span>
                              </span>
                            </span>
                            <span className="font-sans tabular-nums text-[13px] text-ink-2">{sats(f.rate * VBYTES)} sats</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <button
                      type="button"
                      disabled={!typedMatches}
                      onClick={() => setTxs((xs) => [{ label: `To ${short(friendAddress)}`, amount: -(SEND_AMOUNT + feeSats), confs: 0 }, ...xs])}
                      className="press mt-5 w-full bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom disabled:pointer-events-none disabled:opacity-30"
                    >
                      Send {sats(SEND_AMOUNT)} sats
                    </button>
                  </>
                ) : (
                  <>
                    <TxList txs={txs} first />
                    <p className="mt-3 text-[13px] leading-snug text-ink-3">
                      Sent {sats(SEND_AMOUNT)} sats plus a {sats(feeSats)} sat fee. Once it confirms, it can't be reversed.
                    </p>
                    <button type="button" onClick={() => go(4)} className="press group mt-5 flex w-full items-center justify-center gap-2 bg-ink px-4 py-2.5 font-mono text-[14px] font-bold uppercase text-paper bloom">
                      Continue <IconArrowRight className="arrow" />
                    </button>
                  </>
                )}
              </>
            )}

            {step === 4 && (
              <>
                <div className="bg-paper p-4">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] font-semibold">Wallet Support</span>
                    <span className="meta text-ink-3">Direct message</span>
                  </p>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
                    Hello, we've detected unusual activity and your wallet will be locked in 30 minutes. To keep your funds
                    safe, reply with your 12 recovery words so we can verify you.
                  </p>
                </div>

                {scam === "ask" && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setScam("gave");
                        setDrained(true);
                      }}
                      className="press border-2 border-rule bg-paper px-3 py-3 text-[14px] bloom"
                    >
                      Send the words
                    </button>
                    <button type="button" onClick={() => setScam("refused")} className="press bg-ink px-3 py-3 text-[14px] font-medium text-paper bloom">
                      Ignore and block
                    </button>
                  </div>
                )}

                {scam === "gave" && (
                  <div className="settle mt-4 border-l-2 border-accent pl-3" role="status">
                    <p className="text-[15px] font-semibold text-accent">Your balance is now 0.</p>
                    <p className="mt-1 text-[14px] leading-snug text-ink-2">
                      Whoever has the words has the wallet. They moved everything within seconds, and nobody can reverse it.
                      No real support team ever asks for them.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setScam("ask");
                        setDrained(false);
                      }}
                      className={`${chip} mt-3 border-rule bg-paper`}
                    >
                      Try that again
                    </button>
                  </div>
                )}

                {scam === "refused" && (
                  <div className="settle mt-4 border-l-2 border-ink pl-3" role="status">
                    <p className="text-[15px] font-semibold">Right call.</p>
                    <p className="mt-1 text-[14px] leading-snug text-ink-2">
                      Urgency, a stranger who messaged first, and a request for your words: three warning signs at once. Your
                      words never leave your paper.
                    </p>
                  </div>
                )}

                {scam === "refused" && (
                  <div className="mt-6 border-t-2 border-rule pt-5">
                    <p className="flex items-center gap-2 text-[15px] font-medium">
                      <IconCheck /> Practice done
                    </p>
                    <button type="button" onClick={() => { fresh(); go(0); }} className={`${chip} mt-3 border-rule bg-paper`}>
                      Start a new wallet
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {step === 4 && scam === "refused" && (
        <div className="settle mt-14 border-t-2 border-rule pt-5">
          <p className="kicker text-accent">Next</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {[
              ["self-custody", "Self-custody"],
              ["hardware-wallet", "Hardware wallets"],
              ["bitcoin-fees", "Fees"],
            ].map(([slug, label]) => (
              <li key={slug}>
                <Link href={`/topics/${slug}`} className="press group inline-flex items-center gap-2 border-2 border-rule px-4 py-2.5 font-mono text-[14px] font-bold uppercase bloom">
                  {label} <IconArrowRight className="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function TxList({ txs, first }: { txs: Tx[]; first?: boolean }) {
  return (
    <ul className={`${first ? "" : "mt-4"} divide-y-2 divide-rule border-y-2 border-rule`} aria-live="polite">
      {txs.map((t, i) => (
        <li key={i} className="flex items-baseline justify-between gap-3 py-3">
          <span className="min-w-0">
            <span className={`block truncate text-[14px] ${ADDR}`}>{t.label}</span>
            <span className={`block text-[12px] ${t.confs === 0 ? "text-accent" : "text-ink-3"}`}>
              {t.confs === 0 ? "Unconfirmed, waiting for a block" : `${t.confs}${t.confs >= 3 ? "+" : ""} confirmation${t.confs === 1 ? "" : "s"}`}
            </span>
          </span>
          <span className="shrink-0 font-sans tabular-nums text-[14px]">
            {t.amount > 0 ? "+" : "−"}
            {sats(Math.abs(t.amount))}
          </span>
        </li>
      ))}
    </ul>
  );
}
