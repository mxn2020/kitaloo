import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "../../parts/button/Button";
import { EmptyState } from "../../parts/empty-state/EmptyState";
import { enSections } from "../../words/en/sections";
import { useWords } from "../../words/useWords";

export interface PageCatcherProps {
  children: ReactNode;
  /**
   * Changes when somebody goes to another page (the address, for instance): then the fault is forgotten, so that one
   * broken page does not lock all others.
   */
  page?: string;
  /** Gets every fault, to note it or to send it somewhere. */
  onFault?: (error: Error, where: string) => void;
  /** Where "To the start" leads. Default "/". */
  homeHref?: string;
  /** Another picture of the fault. */
  render?: (fault: { error: Error; again: () => void }) => ReactNode;
}
interface State {
  error: Error | null;
  page: string | undefined;
}
const asError = (fault: unknown): Error =>
  fault instanceof Error ? fault : new Error(typeof fault === "string" ? fault : "Unknown fault");

/**
 * No blank page, ever. Put one around the app and one around each page: whatever breaks inside, people see what
 * happened and a way on, while bars and menus around it go on working.
 *
 * @example
 * <PageCatcher page={path} onFault={report}><Page /></PageCatcher>
 */
export class PageCatcher extends Component<PageCatcherProps, State> {
  override state: State = { error: null, page: this.props.page };

  static getDerivedStateFromError(fault: unknown): Partial<State> {
    return { error: asError(fault) };
  }
  static getDerivedStateFromProps(props: PageCatcherProps, state: State): Partial<State> | null {
    return props.page === state.page ? null : { page: props.page, error: null };
  }
  override componentDidCatch(fault: unknown, info: ErrorInfo): void {
    // Telling about a fault must never cause the next one.
    try {
      this.props.onFault?.(asError(fault), info.componentStack ?? "");
    } catch (error) {
      console.error(error);
    }
  }
  override render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    const again = () => this.setState({ error: null });
    if (this.props.render) return this.props.render({ error, again });
    return <Broken error={error} again={again} homeHref={this.props.homeHref ?? "/"} />;
  }
}
interface BrokenProps {
  error: Error;
  again: () => void;
  homeHref: string;
}
function Broken({ error, again, homeHref }: BrokenProps) {
  const say = useWords(enSections);
  return (
    <div data-k="page-broken" role="alert">
      <EmptyState
        level={2}
        title={say("catch.title")}
        action={
          <div data-k="page-broken-ways">
            <Button kind="main" onClick={again}>
              {say("catch.again")}
            </Button>
            <Button href={homeHref}>{say("catch.home")}</Button>
          </div>
        }
      >
        {say("catch.text")}
        <details data-k="page-broken-details">
          <summary>{say("catch.details")}</summary>
          <code>{error.message}</code>
        </details>
      </EmptyState>
    </div>
  );
}
