import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Home, Search, User, Menu } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

type IconComponentType = React.ElementType<{ className?: string }>;

export interface MobileDockItem {
  label: string;
  icon: IconComponentType;
  path?: string;
  action?: () => void;
}

export interface MobileDockProps {
  onMenuClick?: () => void;
}

const MobileDock: React.FC<MobileDockProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const userType = user?.user_metadata?.user_type;
  const isLawyer = userType === 'lawyer';

  const handlePanelClick = useCallback(() => {
    if (!user) {
      toast.error("Giriş yapmanız gerekiyor", {
        description: "Panele erişmek için lütfen giriş yapın veya üye olun.",
      });
      navigate('/auth', { state: { returnUrl: location.pathname } });
      return;
    }
    const dashboardUrl = isLawyer ? '/avukat-dashboard' : '/musvekkil-dashboard';
    navigate(dashboardUrl);
  }, [user, isLawyer, navigate, location.pathname]);

  const handleMenuClick = useCallback(() => {
    onMenuClick?.();
  }, [onMenuClick]);

  const menuItems = useMemo(() => [
    { label: 'Ana Sayfa', icon: Home, path: '/' },
    { label: 'Avukat Ara', icon: Search, path: '/avukat-ara' },
    { label: 'Panelim', icon: User, path: '/dashboard' },
    { label: 'Menü', icon: Menu, path: undefined },
  ], []);

  const getActiveIndex = useCallback(() => {
    const path = location.pathname;
    if (path === '/') return 0;
    if (path === '/avukat-ara') return 1;
    if (path.includes('dashboard')) return 2;
    return -1;
  }, [location.pathname]);

  const [activeIndex, setActiveIndex] = useState(getActiveIndex);
  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const newActiveIndex = getActiveIndex();
    setActiveIndex(newActiveIndex);
  }, [getActiveIndex]);

  useEffect(() => {
    const setLineWidth = () => {
      const activeItemElement = itemRefs.current[activeIndex];
      const activeTextElement = textRefs.current[activeIndex];

      if (activeItemElement && activeTextElement) {
        const textWidth = activeTextElement.offsetWidth;
        activeItemElement.style.setProperty('--lineWidth', `${textWidth}px`);
      }
    };

    setLineWidth();
    window.addEventListener('resize', setLineWidth);
    return () => window.removeEventListener('resize', setLineWidth);
  }, [activeIndex]);

  const handleItemClick = useCallback((index: number, item: typeof menuItems[0]) => {
    if (index === 2) {
      // Panelim
      handlePanelClick();
    } else if (index === 3) {
      // Menü
      handleMenuClick();
    } else if (item.path) {
      navigate(item.path);
    }
    
    if (index !== 3) {
      setActiveIndex(index);
    }
  }, [handlePanelClick, handleMenuClick, navigate]);

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-[9999] lg:hidden pointer-events-none"
      style={{ 
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        transform: 'translateZ(0)',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
      }}
    >
      <div 
        className="flex justify-around items-center py-2 px-2 mx-2 mb-2 rounded-2xl border border-border bg-card pointer-events-auto"
        style={{ 
          boxShadow: '0 -4px 16px rgba(0,0,0,0.08), 0 -1px 4px rgba(0,0,0,0.04)',
          transform: 'translateZ(0)',
        }}
      >
        {menuItems.map((item, index) => {
          const isActive = index === activeIndex;
          const IconComponent = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => handleItemClick(index, item)}
              ref={(el) => { itemRefs.current[index] = el; }}
              className={`
                relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl
                min-w-[60px] active:scale-95 transition-transform duration-75
                ${isActive ? 'bg-foreground/10' : 'bg-transparent'}
              `}
              style={{ '--lineWidth': '0px' } as React.CSSProperties}
            >
              <IconComponent 
                className={`w-5 h-5 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}
              />
              
              <span
                ref={(el) => { textRefs.current[index] = el; }}
                className={`text-[10px] font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}
              >
                {item.label}
              </span>

              {isActive && (
                <div 
                  className="absolute -bottom-0.5 h-0.5 rounded-full bg-foreground"
                  style={{ width: 'var(--lineWidth)' }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export { MobileDock };
