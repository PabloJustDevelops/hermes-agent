import { registry } from '@/contrib/registry'

import { $workspaceMode, $workspaceOwnerKey, workspaceScopeKey } from '../workspace-scope'

import { resolveDisplayedGroupPanes } from './renderer/strip-visibility'
import { $hiddenTreePanes, isNarrowViewport, paneOpeners, revealTreePane } from './store'
import { $routeCollapsedPanes } from './store-route-collapse'

/** The tab a zone paints: its active one, or, while that can't show (hidden or unregistered), the one
 *  TreeGroup stands in for it: the workspace's remembered tab, else the first shown. The same resolver
 *  and inputs as shownPanesInGroup, plus the renderer's memory key. */
export function displayedPaneInGroup(group: { active?: string; panes: readonly string[] }): string {
  const registered = registry.getArea('panes')

  return resolveDisplayedGroupPanes(group, {
    hiddenPanes: $hiddenTreePanes.get(),
    memoryKey: workspaceScopeKey($workspaceMode.get(), $workspaceOwnerKey.get()),
    narrow: isNarrowViewport(),
    paneFor: id => registered.find(c => c.id === id),
    routeCollapsed: $routeCollapsedPanes.get()
  }).activeId
}

/** `restoreTreePane` for a pane its binding may keep hidden after it opens: Files is open-but-hidden
 *  in a chat with no folder, and forcing it on screen would show an empty tree. Opens it, and fronts
 *  it only if it then shows. */
export function reopenTreePane(paneId: string): void {
  const open = paneOpeners[paneId]

  if (open) {
    open()

    if ($hiddenTreePanes.get().has(paneId)) {
      return
    }
  }

  revealTreePane(paneId)
}
