import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { LogIn, UserPlus, Users } from 'lucide-react';
import { pathForTab } from '../../routes';
import { focusRing } from './constants';

interface VisitorActionsProps {
  onSelect: () => void;
}

export const VisitorActions = memo<VisitorActionsProps>(({ onSelect }) => (
  <div className="space-y-2">
    <NavLink
      to={pathForTab('register')}
      onClick={onSelect}
      className={({ isActive }) =>
        `flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold text-white transition-colors ${focusRing} ${
          isActive ? 'bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
        }`
      }
    >
      <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
      Créer un compte
    </NavLink>
    <div className="grid grid-cols-2 gap-2">
      {[
        { tab: 'login', label: 'Connexion', icon: LogIn },
        { tab: 'join', label: 'Rejoindre', icon: Users }
      ].map(({ tab, label, icon: Icon }) => (
        <NavLink
          key={tab}
          to={pathForTab(tab)}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${focusRing} ${
              isActive
                ? 'border-blue-200 bg-blue-50 text-blue-700'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`
          }
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </div>
  </div>
));

VisitorActions.displayName = 'VisitorActions';