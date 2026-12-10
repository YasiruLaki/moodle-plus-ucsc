import { render } from 'preact';
import { SELECTORS } from '../../adapter/ugvle';
import { mountShadow } from '../../ui/mount';
import { Dashboard, type DashboardProps } from './Dashboard';
import css from './dashboard.css?raw';

/** Added to <html> once the new dashboard is in place; CSS then removes the old timeline. */
export const MOUNTED_CLASS = 'vle-dash-mounted';

/**
 * Puts the dashboard at the top of the dashboard's block region and returns a function that
 * re-renders it. Pure DOM: the preview gallery uses it with sample data.
 */
export function mountDashboard(doc: Document): ((props: DashboardProps) => void) | null {
  const region = doc.querySelector(SELECTORS.dashboardBlocks);
  if (!region) return null;
  const { root } = mountShadow(region, 'afterbegin', { id: 'vle-dashboard', css });
  doc.documentElement.classList.add(MOUNTED_CLASS);
  return (props) => render(<Dashboard {...props} />, root);
}
