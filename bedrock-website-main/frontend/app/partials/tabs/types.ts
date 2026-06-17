export interface TabItem {
  id: string;
  label: string;
}

export interface TabSwitcherProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'compact' | 'tight';
  className?: string;
}
