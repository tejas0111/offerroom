# AgentInterface API map
Read from `node_modules` only: `@openuidev/react-ui@0.20.5` (`dist/index.d.mts`, `dist/components/**`),
`@openuidev/react-headless@0.20.6`, `@openuidev/react-lang@1.3.0`, `@openuidev/react-components@0.0.8`.
The `react-ui` root entry does `export * from "@openuidev/react-headless"`.

## 1. AgentInterface props
```ts
interface AgentInterfaceProps extends Omit<ChatProviderProps, "children"> {
  componentLibrary?: Library;           // auto-GenUI rendering when components.AssistantMessage is absent
  onAction?: (event: ActionEvent) => void;
  components?: AgentInterfaceComponents;
  theme?: ThemeProps;
  disableThemeProvider?: boolean;
  logoUrl?: string;                     // default SidebarHeader + MobileHeader
  agentName?: string;
  labels?: AgentInterfaceLabels;         // { defaultCategory?, workspaceToggle?, tabs?: { all?, artifacts?, apps? } }
  starters?: ConversationStarterProps[];
  starterVariant?: ConversationStarterVariant; // "short" | "long" | "card"
  path?: string;                        // controlled path; undefined = thread view
  defaultPath?: string;
  onNavigate?: (next: string | undefined) => void;
  scrollVariant?: ScrollVariant;         // "always" | "once" | "user-message-anchor"
  scrollOnLoad?: boolean;                // default true
  children?: ReactNode;
}

interface AgentInterfaceComponents {
  AssistantMessage?: AssistantMessageComponent;
  UserMessage?: UserMessageComponent;
  ToolCallTimeline?: ToolCallTimelineComponent; // replaces the turn-level tool timeline
}
```
`llm` and `storage` are inherited from `ChatProviderProps` (`react-headless/dist/index.d.mts`):
```ts
interface ChatProviderProps {
  storage?: ChatStorage;  // omitted: internal in-memory storage, no persistence
  llm: ChatLLM;           // required
  artifactRenderers?: ReadonlyArray<ArtifactRendererConfig<any>>;
  artifactCategories?: ArtifactCategory[]; artifactAutoOpen?: boolean;
  children: React.ReactNode;
}
interface ChatLLM { send(params: { threadId: string; messages: Message[]; signal: AbortSignal }): Promise<Response>; streamProtocol: StreamProtocolAdapter; }
```
### toolProvider
Neither `AgentInterfaceProps` nor `ChatProviderProps` has a `toolProvider` prop; it appears
only on react-lang's `RendererProps` (and the cloud artifact renderer). The default
`GenUIAssistantMessage` renders `<Renderer response={content} library isStreaming onAction
onStateUpdate initialState />` with no provider (`dist/index.mjs`). The supported override is
`components.AssistantMessage`:
```ts
type AssistantMessageComponent = React.ComponentType<{ message: AssistantMessage; isStreaming: boolean }>;
// AssistantMessage from @ag-ui/core: { id, role: "assistant", content?, toolCalls?, ... }
```
```tsx
const AssistantMessage: AssistantMessageComponent = ({ message, isStreaming }) => (
  <Renderer response={message.content ?? null} library={library} isStreaming={isStreaming}
    toolProvider={{ query_offers: async (args) => (await fetch("/api/offers", {
      method: "POST", body: JSON.stringify(args) })).json() }} />);
<AgentInterface llm={llm} storage={storage} componentLibrary={library} components={{ AssistantMessage }} />
```
```ts
// react-lang RendererProps.toolProvider
toolProvider?: Record<string, (args: Record<string, unknown>) => Promise<unknown>> | McpClientLike | null;
```
Caveat: the built-in path parses `message.content` with react-ui's internal `readMessage`
and persists form state via react-lang's `buildMessage`; `readMessage` is not exported, so exact
context/attribute parity in a custom component is UNVERIFIED. `Renderer` accepts raw OpenUI
Lang or a stored message with protocol markers, so `message.content` renders normally.

## 2. fetchLLM, adapters, message formats
```ts
interface FetchLLMOptions {
  url: string;                         // POSTs messages, returns a streaming Response
  streamAdapter: StreamProtocolAdapter;
  messageFormat?: MessageFormat;       // default identity (canonical Message)
  headers?: Record<string, string>; fetch?: typeof fetch;
  body?: Record<string, unknown>;       // extra body fields (e.g. model)
}
declare function fetchLLM(options: FetchLLMOptions): ChatLLM;

interface MessageFormat {
  toApi(messages: Message[]): unknown;  // AG-UI -> backend
  fromApi(data: unknown): Message[];    // backend -> AG-UI
}
interface StreamProtocolAdapter { parse(response: Response): AsyncIterable<AGUIEvent>; }
```
Stream adapters (all `() => StreamProtocolAdapter` unless noted), exported from
`react-headless` and re-exported by `react-ui`:

- `agUIAdapter` - AG-UI events
- `openAIAdapter` - OpenAI Chat Completions SSE
- `openAIReadableStreamAdapter` - NDJSON from OpenAI SDK `Stream.toReadableStream()`
- `openAIResponsesAdapter` - OpenAI Responses API
- `vercelAIAdapter` - Vercel AI SDK v6/v7 UIMessage streams
- `langGraphAdapter(options?: LangGraphAdapterOptions)` - LangGraph named SSE (`onInterrupt?`)
- `eveAdapter(options?: EveAdapterOptions)` - Eve session streams (`onEvent?`)

Message formats: `identityMessageFormat` (default), `openAIMessageFormat` (Chat Completions
`ChatCompletionMessageParam`), `openAIConversationMessageFormat` (Responses/Conversations),
`vercelAIMessageFormat` (AI SDK v6/v7 `UIMessage`), `langGraphMessageFormat` (LangChain-style
`LangChainMessage`, `type: "human" | "ai" | "tool" | ...`).

## 3. ChatStorage and storage helpers
```ts
interface ChatStorage {
  thread: ThreadStorage;
  artifact?: ArtifactStorage; // absent -> Artifacts nav and browser unavailable
}
interface ThreadStorage {
  listThreads(cursor?: string): Promise<{ threads: Thread[]; nextCursor?: string }>;
  createThread(firstMessage: UserMessage): Promise<Thread>;
  getMessages(threadId: string): Promise<Message[]>;
  updateThread(thread: Thread): Promise<Thread>;
  deleteThread(id: string): Promise<void>;
}
// Thread = { id: string; title: string; createdAt: string | number; isPending?: boolean }
```
`ArtifactStorage` requires `list`, `get`, `update`, with optional `stream`, `pin`, `unpin`,
`delete`, `getQueryResults`, `putQueryResult`, `share`, `unshare` (see the react-headless d.mts).

- `restStorage({ baseUrl, messageFormat?, headers?, fetch? }): ChatStorage` - REST thread
  storage. `GET {baseUrl}/get`, `POST {baseUrl}/create`, `GET {baseUrl}/get/{threadId}`,
  `PATCH {baseUrl}/update/{threadId}`, `DELETE {baseUrl}/delete/{threadId}`. Thread channel only.
- `useOpenuiCloudStorage(options: OpenuiCloudOptions): ChatStorage` - OpenUI Cloud `/v1`
  storage hook. Options: `apiBaseUrl?`, `token` (`string | (() => Promise<string>)`),
  `features?`, `cacheQueryResults?`, `fetch?`, `refreshSkewSeconds?`.
- Omitted `storage` -> internal in-memory storage (not exported).
- No localStorage-backed `ChatStorage` helper appears in these typings (UNVERIFIED beyond them).

## 4. ModelSwitcher and WelcomeMascot
```ts
// ModelSwitcher.d.ts
type ModelLogo = ReactNode | { light: ReactNode; dark: ReactNode };
interface ModelOption { id: string; name: string; group?: string; badge?: string; recommended?: boolean; logo?: ModelLogo; }
interface ModelSwitcherProps {
  models: ModelOption[];             // grouped by `group`, first-seen order
  value: string;                     // selected id
  onValueChange: (id: string) => void;
}
// WelcomeMascot.d.ts
declare const WelcomeMascot: ({ className, label }: { className?: string; label?: string }) => import("react").JSX.Element;
```
Use as `<AgentInterface.Welcome image={<WelcomeMascot />} />`.
## 5. ThemeProvider and useThemeModePreference
`react-ui` re-exports these from `@openuidev/react-components/theme`; `react-headless` exports
no theme API.
```ts
type ThemeProps = {
  mode?: ThemeMode; children?: React.ReactNode; // defaults to parent mode or "light"
  lightTheme?: Theme;                 // partial overrides merged onto light defaults
  darkTheme?: Theme;                 // omitted -> lightTheme applies to both
  theme?: Theme;                     // @deprecated, use lightTheme
  cssSelector?: string;              // where --openui-* vars are injected; default "body"
};

type ThemeModePreference = ThemeMode | "system";
declare const THEME_MODE_STORAGE_KEY = "openui-theme-mode";
declare const THEME_MODE_ATTRIBUTE = "data-openui-theme";
declare function useThemeModePreference(storageKey?: string): {
  preference: ThemeModePreference;
  setPreference: (next: ThemeModePreference) => void;
  mode: ThemeMode;                   // resolved; pass to <ThemeProvider mode>
};
```
Also exported by `react-ui` (re-exported from `@openuidev/react-components/theme`): `ThemeProvider`, `ThemeContext`, `useTheme` (`{ theme, mode,
portalThemeClassName }`), `useSystemThemeMode`, `createTheme`, `defaultLightTheme`,
`defaultDarkTheme`, `white`, `black`, `swatch`, `swatchToken`, `swatchTokens`, `withAlpha`,
and the `Theme`, `ThemeMode`, `ColorTheme`, `LayoutTheme`, `TypographyTheme`, `EffectTheme`,
`ChartColorPalette` types.
## 6. AgentInterface subcomponents
| Member | Props |
| --- | --- |
| `Sidebar` (`SidebarSlot`) | `{ children?: ReactNode }` - replaces the whole sidebar content |
| `SidebarHeader` | `{ className?, logo?, agentName?, collapseButton?: ReactNode \| false, children? }` |
| `SidebarContent` / `SidebarFooter` | `{ children?, className? }` |
| `SidebarSeparator` | none |
| `SidebarItem` | `Omit<ComponentPropsWithoutRef<"button">, "children">` + `{ icon?, trailing?, selected?, path?, children: ReactNode }` |
| `ThemeModeToggle` | `{ mode: ThemeMode; onModeChange: (next: ThemeMode) => void; className? }` |
| `ArtifactNav` | `{ className?, icon? }` |
| `Workspace` | `{ className?, children? }` - children replace the rail |
| `Route` | `{ path: string; children?: ReactNode }` - exact match, no params/wildcards |
| `MobileHeader` | `{ className?, logo?, agentName?, menuButton?: ReactNode \| false, newChatButton?: ReactNode \| false, actions?, children? }` |
| `ThreadHeader` | `{ start?, center?, end?, children?, showChatTitle? = true, showChatActions? = true, className? }` |
| `Welcome` (`WelcomeScreen`) | content: `{ className?, glowAnimation?, title?, description?, image?: { url: string } \| ReactNode, starters?, starterVariant?, promptTemplates?, startersTabLabel?, startersTabIcon?, children?: never }` or `{ className?, glowAnimation?, children: ReactNode }` (all content props `?: never`) |
| `WelcomeGlow` | `{ children: ReactNode; className? }` |
| `Composer` | `{ className?, placeholder?, starters?, starterVariant?, children? }` - children replace the composer |
| `NewChatButton` / `HistoryButton` / `ThreadList` | `{ className? }` |
| `Messages` | `{ className?, loader?, assistantMessage?, userMessage?, toolCallTimeline? }` |
| `MessageLoading` | none |
| `ScrollArea` | `{ children?, className?, scrollVariant?, userMessageSelector?, scrollOnLoad? }` |
```ts
type ConversationStarterVariant = "short" | "long" | "card";
interface ConversationStarterProps { displayText: string; prompt: string; icon?: ReactNode; }
type ToolCallTimelineComponent = React.ComponentType<{
  activities: ToolActivity[]; steps: TimelineStep[]; isLast: boolean; awaitingResponse: boolean;
}>;
```
`ModelSwitcher` is a normal export, not a static member; place it with
`<AgentInterface.ThreadHeader start={<ModelSwitcher ... />} />`.
