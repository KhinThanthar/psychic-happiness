import { Seal } from "./Seal";
import { feedback } from "./utils/feedback";
import { validTheme } from "./themes/themeConfig";
import { useRef } from "react";
import { useReducedMotion, MotionConfig } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Minus,
  Plus,
  Settings,
  Shuffle,
  Utensils,
  Building2,
  MapPin,
  Briefcase,
  Package,
  PawPrint,
  X,
  Check,
  Volume2,
  Smartphone,
} from "lucide-react";
import type { CategorySelection, Difficulty } from "./types/keyword";
import type { GamePhase, Round, GameSummary } from "./types/game";
import type { ThemeConfig, Texture, Emblem } from "./types/theme";
import { keywordDatabase } from "./engine/keywordLoader";
import {
  createRound,
  getImposterCount,
  filterKeywords,
} from "./engine/gameEngine";
import { loadJson, saveJson } from "./utils/storage";
import { themes, defaultTheme } from "./themes/themeConfig";
import { contrast } from "./utils/contrast";

const PREF_KEY = "trust-no-one-preferences-v1";
const THEME_KEY = "trust-no-one-theme-v1";
interface Preferences {
  playerCount: number;
  category: CategorySelection;
  difficulty: Difficulty;
  hints: boolean;
}
const saved =
  loadJson<Preferences>(PREF_KEY, {
    playerCount: 5,
    category: "random",
    difficulty: "easy",
    hints: false,
  }) || ({} as Preferences);
const categoryIcons = {
  food: Utensils,
  city: Building2,
  place: MapPin,
  job: Briefcase,
  thing: Package,
  animal: PawPrint,
  random: Shuffle,
};

function Logo() {
  return (
    <div className="logo-mark">
      <div className="logo-key">
        <Seal />
      </div>
      <div className="brand">
        <strong>TRUST NO ONE</strong>
        <small>EVERYONE HAS A SECRET</small>
      </div>
    </div>
  );
}

function App() {
  const [phase, setPhase] = useState<GamePhase>(() =>
    (
      performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming | undefined
    )?.type === "reload"
      ? "setup"
      : "splash",
  );
  const [playerCount, setPlayerCount] = useState(
    Number.isInteger(saved.playerCount) &&
      saved.playerCount >= 3 &&
      saved.playerCount <= 30
      ? saved.playerCount
      : 5,
  );
  const [category, setCategory] = useState<CategorySelection>(
    ["food", "city", "place", "job", "thing", "animal", "random"].includes(
      saved.category,
    )
      ? saved.category
      : "random",
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    ["easy", "medium", "hard"].includes(saved.difficulty)
      ? saved.difficulty
      : "easy",
  );
  const [hints, setHints] = useState(saved.hints === true);
  const [theme, setTheme] = useState<ThemeConfig>(() =>
    validTheme(loadJson<ThemeConfig>(THEME_KEY, defaultTheme)),
  );
  const [settings, setSettings] = useState(false);
  const [round, setRound] = useState<Round | null>(null);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [locked, setLocked] = useState(false);
  const reduced = useReducedMotion() || theme.animation === "off";
  const duration = reduced ? 0 : theme.animation === "subtle" ? 320 : 700;
  const revealed = phase === "revealed";
  const pending = useRef(false);
  const starting = useRef(false);
  useEffect(() => {
    if (phase !== "splash") return;
    const id = setTimeout(() => setPhase("setup"), reduced ? 0 : 1750);
    return () => clearTimeout(id);
  }, [phase, reduced]);
  useEffect(() => {
    if (phase !== "revealing") return;
    const id = setTimeout(() => {
      if (!document.hidden) {
        setPhase("revealed");
        setLocked(false);
      }
    }, duration);
    return () => clearTimeout(id);
  }, [phase, duration]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [playerIndex, round, settings]);

  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    saveJson(PREF_KEY, { playerCount, category, difficulty, hints });
  }, [playerCount, category, difficulty, hints]);
  useEffect(() => {
    saveJson(THEME_KEY, theme);
    const root = document.documentElement;
    root.style.setProperty("--bg", theme.background);
    root.style.setProperty("--surface", theme.surface);
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--text", theme.text);
    root.style.setProperty("--card-border", theme.cardBorder);
    root.style.setProperty("--radius", `${theme.radius}px`);
  }, [theme]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden && (phase === "revealing" || phase === "revealed")) {
        if (!pending.current) {
          setPhase("handover");
          setLocked(false);
        }
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [phase]);
  const imposterCount = getImposterCount(playerCount);
  const eligible = useMemo(
    () =>
      filterKeywords(keywordDatabase, {
        playerCount,
        category,
        difficulty,
        hints,
      }),
    [playerCount, category, difficulty, hints],
  );
  const poolError = eligible.length
    ? ""
    : hints
      ? "No words with hints are available for this selection. Choose another category or turn off hints."
      : "No words are available for this selection. Please choose another category or difficulty.";
  const begin = () => {
    if (starting.current) return;
    starting.current = true;
    feedback(theme);
    setError("");
    try {
      const next = createRound(keywordDatabase, {
        playerCount,
        category,
        difficulty,
        hints,
      });
      setRound(next);
      setPlayerIndex(0);
      setLocked(false);
      setPhase("handover");
    } catch (e) {
      starting.current = false;
      setError(e instanceof Error ? e.message : "Unable to begin game.");
    }
  };
  const reveal = () => {
    if (pending.current || locked || phase !== "handover" || document.hidden)
      return;
    feedback(theme);
    setLocked(true);
    setPhase("revealing");
  };
  const advance = () => {
    if (locked || !round || pending.current || !revealed) return;
    pending.current = true;
    feedback(theme);
    setLocked(true);
    setPhase("concealing");
    setTimeout(
      () => {
        if (playerIndex + 1 >= round.config.playerCount) {
          setSummary({
            players: round.config.playerCount,
            imposters: getImposterCount(round.config.playerCount),
            category: round.config.category,
            difficulty: round.config.difficulty,
            hints: round.config.hints,
          });
          setRound(null);
          setPhase("ready");
        } else {
          setPlayerIndex((i) => i + 1);
          setPhase("handover");
        }
        pending.current = false;
        setLocked(false);
      },
      Math.max(duration, 250),
    );
  };
  const newGame = () => {
    starting.current = false;
    setRound(null);
    setSummary(null);
    setPlayerIndex(0);
    setPhase("setup");
  };
  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <main
        data-motion={reduced ? "off" : theme.animation}
        style={
          {
            "--flip": duration + "ms",
            "--ink":
              contrast(theme.accent, "#15110a") > 4.5 ? "#15110a" : "white",
          } as React.CSSProperties
        }
        className={`app texture-${theme.texture}`}
      >
        <div className="dust" aria-hidden="true" />
        <AnimatePresence mode="wait" initial={!reduced}>
          {phase === "splash" && (
            <motion.section
              key="splash"
              className="screen splash"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button
                className="skip"
                onClick={() => {
                  setPhase("setup");
                }}
              >
                Skip
              </button>
              <motion.div
                className="emblem splash-emblem"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <Seal />
              </motion.div>
              <motion.h1
                initial={{ y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35 }}
              >
                TRUST NO ONE
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                Everyone has a secret.
              </motion.p>
              <motion.button
                className="enter-link"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
                onClick={() => {
                  setPhase("setup");
                }}
              >
                ENTER
              </motion.button>
            </motion.section>
          )}
          {phase === "setup" && (
            <motion.section
              key="setup"
              inert={settings}
              className="screen setup"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <header className="setup-header">
                <Logo />
                <button
                  className="icon-button"
                  aria-label="Open settings"
                  onClick={() => setSettings(true)}
                >
                  <Settings />
                </button>
              </header>
              <div className="showcase" aria-hidden="true">
                <div className="fan">
                  {(["eye", theme.emblem, "mask"] as Emblem[]).map(
                    (kind, i) => (
                      <div key={i}>
                        <span>◆</span>
                        <Seal kind={kind} />
                        <span>◆</span>
                      </div>
                    ),
                  )}
                </div>
                <strong>TRUST NO ONE</strong>
                <em>Everyone has a secret.</em>
              </div>
              <div className="setup-content">
                <div className="title-block">
                  <div className="ornament">◆</div>
                  <h1>SET THE RULES</h1>
                  <p>
                    Every player has a secret. Not everyone knows the truth.
                  </p>
                </div>
                <section className="rule-section">
                  <label>PLAYERS</label>
                  <div className="counter">
                    <button
                      aria-label="Decrease players"
                      disabled={playerCount === 3}
                      onClick={() => setPlayerCount((v) => Math.max(3, v - 1))}
                    >
                      <Minus />
                    </button>
                    <motion.strong
                      key={playerCount}
                      initial={{ y: -5, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                    >
                      {String(playerCount).padStart(2, "0")}
                    </motion.strong>
                    <button
                      aria-label="Increase players"
                      disabled={playerCount === 30}
                      onClick={() => setPlayerCount((v) => Math.min(30, v + 1))}
                    >
                      <Plus />
                    </button>
                  </div>
                </section>
                <section className="rule-section imposters">
                  <label>IMPOSTERS</label>
                  <strong>{imposterCount}</strong>
                  <p>
                    {playerCount >= 8
                      ? "Two Imposters are assigned when there are eight or more players."
                      : "One Imposter is assigned for this player count."}
                  </p>
                </section>
                <section className="rule-section hint-row">
                  <div>
                    <label>Give hint to Imposter</label>
                    <p>
                      Allow Imposters to receive a clue related to the secret
                      word.
                    </p>
                  </div>
                  <button
                    role="switch"
                    aria-label="Give hint to Imposter"
                    aria-checked={hints}
                    className={`switch ${hints ? "on" : ""}`}
                    onClick={() => setHints((v) => !v)}
                  >
                    <span />
                  </button>
                </section>
                <section className="rule-section">
                  <label>CATEGORY</label>
                  <div className="categories">
                    {(
                      [
                        "random",
                        "food",
                        "city",
                        "place",
                        "job",
                        "thing",
                        "animal",
                      ] as CategorySelection[]
                    ).map((id) => {
                      const Icon = categoryIcons[id];
                      return (
                        <button
                          key={id}
                          aria-label={id[0].toUpperCase() + id.slice(1)}
                          aria-pressed={category === id}
                          className={category === id ? "selected" : ""}
                          onClick={() => setCategory(id)}
                        >
                          <Icon />
                          <span>
                            {id === "random"
                              ? "Random"
                              : id[0].toUpperCase() + id.slice(1)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
                <section className="rule-section">
                  <label>DIFFICULTY</label>
                  <div className="difficulty">
                    {(["easy", "medium", "hard"] as Difficulty[]).map((id) => (
                      <button
                        key={id}
                        aria-pressed={difficulty === id}
                        className={difficulty === id ? "selected" : ""}
                        onClick={() => setDifficulty(id)}
                      >
                        {id[0].toUpperCase() + id.slice(1)}
                      </button>
                    ))}
                  </div>
                </section>
                {(error || poolError) && (
                  <p className="error" role="alert">
                    {error || poolError}
                  </p>
                )}
                <button
                  className="primary"
                  disabled={eligible.length === 0}
                  onClick={begin}
                >
                  BEGIN GAME
                </button>
                <small className="count">
                  {eligible.length} available words
                </small>
              </div>
            </motion.section>
          )}
          {(phase === "concealing" ||
            phase === "handover" ||
            phase === "revealing" ||
            phase === "revealed") &&
            round && (
              <motion.section
                key={`player-${playerIndex}`}
                className="screen reveal-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <header className="card-header">
                  <span>
                    PLAYER {String(playerIndex + 1).padStart(2, "0")} /{" "}
                    {String(round.config.playerCount).padStart(2, "0")}
                  </span>
                  <div className="progress">
                    <i
                      style={{
                        width: `${((playerIndex + 1) / round.config.playerCount) * 100}%`,
                      }}
                    />
                  </div>
                </header>
                <p className="handover">
                  Pass the device to Player {playerIndex + 1}.<br />
                  <span>Make sure only this player can see the screen.</span>
                </p>
                <div className="card-stage">
                  <button
                    className={`secret-card ${revealed || phase === "revealing" ? "flipped" : ""}`}
                    onClick={revealed ? undefined : reveal}
                    aria-label="Classified card"
                    disabled={locked || revealed}
                  >
                    <div className="card-inner">
                      <article className="card-face card-back">
                        <div className="card-border">
                          <div className="corner tl">◆</div>
                          <div className="corner tr">◆</div>
                          <div className="corner bl">◆</div>
                          <div className="corner br">◆</div>
                          <div className="card-title">CLASSIFIED</div>
                          <div className="keyhole-art">
                            <Seal kind={theme.emblem} />
                          </div>
                          <div className="card-subtitle">
                            Your secret awaits.
                          </div>
                        </div>
                      </article>
                      {phase !== "handover" && (
                        <article
                          aria-hidden={!revealed}
                          className={`card-face card-front ${round.imposterIndexes.includes(playerIndex) ? "imposter" : "civilian"}`}
                        >
                          <div className="card-border">
                            <div className="role-emblem">
                              <Seal
                                kind={
                                  round.imposterIndexes.includes(playerIndex)
                                    ? "mask"
                                    : "shield"
                                }
                              />
                            </div>
                            {round.imposterIndexes.includes(playerIndex) ? (
                              <>
                                <h2>IMPOSTER</h2>
                                <p className="role-line">
                                  You don't know the secret.
                                </p>
                                {round.config.hints && round.keyword.hint ? (
                                  <div className="hint">
                                    <span>YOUR HINT</span>
                                    <strong lang="my">
                                      {round.keyword.hint}
                                    </strong>
                                  </div>
                                ) : (
                                  <p className="blend">
                                    Blend in. Don't get caught.
                                  </p>
                                )}
                              </>
                            ) : (
                              <>
                                <h2>CIVILIAN</h2>
                                <span className="secret-label">
                                  YOUR SECRET WORD
                                </span>
                                <strong lang="my" className="secret-word">
                                  {round.keyword.word}
                                </strong>
                                <p className="remember">
                                  Remember your word. Tell no one.
                                </p>
                              </>
                            )}
                          </div>
                        </article>
                      )}
                    </div>
                  </button>
                </div>
                {revealed && (
                  <span className="sr" role="status">
                    {round.imposterIndexes.includes(playerIndex)
                      ? "Imposter. " +
                        (hints ? round.keyword.hint : "Blend in.")
                      : "Civilian. " + round.keyword.word}
                  </span>
                )}
                {!revealed ? (
                  <button
                    className="primary reveal-button"
                    onClick={reveal}
                    disabled={locked}
                  >
                    REVEAL IDENTITY
                  </button>
                ) : (
                  <button
                    className="primary reveal-button"
                    onClick={advance}
                    disabled={locked}
                  >
                    {playerIndex + 1 === round.config.playerCount
                      ? "HIDE & FINISH"
                      : "HIDE & NEXT PLAYER"}
                  </button>
                )}
              </motion.section>
            )}
          {phase === "ready" && summary && (
            <motion.section
              key="ready"
              className="screen ready"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="closed-deck">
                <div />
                <div />
                <div>
                  <Seal kind={theme.emblem} />
                </div>
              </div>
              <motion.h1
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                THE SECRETS ARE SET
              </motion.h1>
              <p className="ready-sub">
                Everyone knows their role. Now find out who doesn't belong.
              </p>
              <p className="instruction">
                Put the device aside. Take turns giving clues, discuss your
                suspicions and identify the Imposter.
              </p>
              <div className="summary">
                <span>
                  <small>Players</small>
                  <strong>{summary.players}</strong>
                </span>
                <span>
                  <small>Imposters</small>
                  <strong>{summary.imposters}</strong>
                </span>
                <span>
                  <small>Category</small>
                  <strong>
                    {summary.category === "random"
                      ? "Random"
                      : summary.category[0].toUpperCase() +
                        summary.category.slice(1)}
                  </strong>
                </span>
                <span>
                  <small>Difficulty</small>
                  <strong>
                    {summary.difficulty[0].toUpperCase() +
                      summary.difficulty.slice(1)}
                  </strong>
                </span>
                <span>
                  <small>Hints</small>
                  <strong>{summary.hints ? "Enabled" : "Disabled"}</strong>
                </span>
              </div>
              <button className="primary" onClick={newGame}>
                NEW GAME
              </button>
            </motion.section>
          )}
        </AnimatePresence>
        {settings && (
          <SettingsModal
            theme={theme}
            onChange={setTheme}
            onClose={() => setSettings(false)}
          />
        )}
      </main>
    </MotionConfig>
  );
}
function SettingsModal({
  theme,
  onChange,
  onClose,
}: {
  theme: ThemeConfig;
  onChange: (v: ThemeConfig) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement;
    document
      .querySelector<HTMLButtonElement>(".settings-modal button")
      ?.focus();
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("keydown", close);
      opener?.focus();
    };
  }, [onClose]);
  const [draft, setDraft] = useState(theme);
  const warning =
    contrast(draft.background, draft.text) < 4.5 ||
    contrast(draft.surface, draft.text) < 4.5 ||
    contrast(draft.accent, draft.background) < 3;
  const update = (patch: Partial<ThemeConfig>) =>
    setDraft((v) => ({ ...v, ...patch }));
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="settings-modal"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <header>
          <div>
            <small>APPEARANCE</small>
            <h2>Settings</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Close settings"
            onClick={onClose}
          >
            <X />
          </button>
        </header>
        <div className="preset-grid">
          {Object.entries(themes).map(([key, preset]) => (
            <button
              key={key}
              className={draft.preset === preset.preset ? "selected" : ""}
              onClick={() =>
                setDraft({
                  ...preset,
                  sound: draft.sound,
                  haptic: draft.haptic,
                  animation: draft.animation,
                })
              }
            >
              <i
                style={{
                  background: preset.background,
                  borderColor: preset.accent,
                }}
              />
              <span>{preset.preset}</span>
            </button>
          ))}
        </div>
        <div className="custom-grid">
          <label>
            Background
            <input
              type="color"
              value={draft.background}
              onChange={(e) => update({ background: e.target.value })}
            />
          </label>
          <label>
            Surface
            <input
              type="color"
              value={draft.surface}
              onChange={(e) => update({ surface: e.target.value })}
            />
          </label>
          <label>
            Accent
            <input
              type="color"
              value={draft.accent}
              onChange={(e) => update({ accent: e.target.value })}
            />
          </label>
          <label>
            Text
            <input
              type="color"
              value={draft.text}
              onChange={(e) => update({ text: e.target.value })}
            />
          </label>
          <label>
            Card border
            <input
              type="color"
              value={draft.cardBorder}
              onChange={(e) => update({ cardBorder: e.target.value })}
            />
          </label>
          <label>
            Radius
            <input
              type="range"
              min="0"
              max="16"
              value={draft.radius}
              onChange={(e) => update({ radius: Number(e.target.value) })}
            />
          </label>
        </div>
        <div className="option-row">
          <label>
            Texture
            <select
              value={draft.texture}
              onChange={(e) => update({ texture: e.target.value as Texture })}
            >
              <option value="velvet">Velvet</option>
              <option value="paper">Antique Paper</option>
              <option value="grain">Film Grain</option>
              <option value="artdeco">Art Deco Pattern</option>
              <option value="solid">Solid Color</option>
            </select>
          </label>
          <label>
            Emblem
            <select
              value={draft.emblem}
              onChange={(e) => update({ emblem: e.target.value as Emblem })}
            >
              <option value="keyhole">Keyhole</option>
              <option value="mask">Mask</option>
              <option value="eye">Eye</option>
              <option value="diamond">Diamond</option>
              <option value="crown">Crown</option>
            </select>
          </label>
        </div>
        <div className="option-row">
          <label>
            Animation
            <select
              value={draft.animation}
              onChange={(e) => update({ animation: e.target.value })}
            >
              <option value="cinematic">Cinematic</option>
              <option value="subtle">Subtle</option>
              <option value="off">Off</option>
            </select>
          </label>
        </div>
        <div
          className={`preview texture-${draft.texture}`}
          style={{
            borderRadius: draft.radius,
            background: draft.surface,
            boxShadow: "0 0 0 4px " + draft.background,
            borderColor: draft.cardBorder,
            color: draft.text,
          }}
        >
          <small>LIVE CARD PREVIEW</small>
          <span style={{ color: draft.accent }}>
            <Seal kind={draft.emblem} />
          </span>
          <strong>TRUST NO ONE</strong>
        </div>
        {warning && (
          <p className="contrast-warning">
            Custom colors may have insufficient contrast.
          </p>
        )}
        <div className="toggle-options">
          <label>
            <Volume2 />
            Sound effects
            <button
              role="switch"
              aria-checked={draft.sound}
              className={`switch ${draft.sound ? "on" : ""}`}
              onClick={() => update({ sound: !draft.sound })}
            >
              <span />
            </button>
          </label>
          <label>
            <Smartphone />
            Haptic feedback
            <button
              role="switch"
              aria-checked={draft.haptic}
              className={`switch ${draft.haptic ? "on" : ""}`}
              onClick={() => update({ haptic: !draft.haptic })}
            >
              <span />
            </button>
          </label>
        </div>
        <footer>
          <button className="secondary" onClick={() => setDraft(defaultTheme)}>
            Reset to Default
          </button>
          <button
            className="primary"
            onClick={() => {
              onChange(draft);
              onClose();
            }}
          >
            <Check /> Apply Theme
          </button>
        </footer>
      </motion.section>
    </div>
  );
}
export default App;
