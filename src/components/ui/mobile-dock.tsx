import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Home, Search, User, Menu, Scale } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

type IconComponentType = React.ElementType<{ className?: string }>;

export interface MobileDockItem {
  label: string;
  icon: IconComponentType;
  action: () => void;
  isActive?: boolean;
}

export interface MobileDockProps {
  items?: MobileDockItem[];
  onMenuClick?: () => void;
}

const MobileDock: React.FC<MobileDockProps> = ({ items, onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const userType = user?.user_metadata?.user_type;
  const isLawyer = userType === 'lawyer';

  const getDashboardUrl = () => {
    if (!user) return '/giris-yap';
    if (isLawyer) return '/avukat-dashboard';
    return '/musvekkil-dashboard';
  };

  const handlePanelClick = () => {
    if (!user) {
      toast({
        title: "Giriş yapmanız gerekiyor",
        description: "Panele erişmek için lütfen giriş yapın veya üye olun.",
        variant: "destructive",
      });
      navigate('/giris-yap');
      return;
    }
    navigate(getDashboardUrl());
  };

  const defaultItems: MobileDockItem[] = [
    { 
      label: 'Ana Sayfa', 
      icon: Home, 
      action: () => navigate('/'),
      isActive: location.pathname === '/'
    },
    { 
      label: 'Avukat Ara', 
      icon: Search, 
      action: () => navigate('/avukat-ara'),
      isActive: location.pathname === '/avukat-ara'
    },
    { 
      label: 'Panelim', 
      icon: User, 
      action: handlePanelClick,
      isActive: location.pathname.includes('dashboard')
    },
    { 
      label: 'Menü', 
      icon: Menu, 
      action: () => onMenuClick?.(),
      isActive: false
    },
  ];

  const finalItems = items || defaultItems;
  const [activeIndex, setActiveIndex] = useState(() => {
    const activeItemIndex = finalItems.findIndex(item => item.isActive);
    return activeItemIndex >= 0 ? activeItemIndex : 0;
  });

  const textRefs = useRef<(HTMLElement | null)[]>([]);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const activeItemIndex = finalItems.findIndex(item => item.isActive);
    if (activeItemIndex >= 0 && activeItemIndex !== activeIndex) {
      setActiveIndex(activeItemIndex);
    }
  }, [location.pathname, finalItems]);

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
    return () => {
      window.removeEventListener('resize', setLineWidth);
    };
  }, [activeIndex, finalItems]);

  const handleItemClick = (index: number, action: () => void) => {
    setActiveIndex(index);
    action();
  };

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden"
      style={{ 
        '--component-active-color': 'hsl(0 0% 95%)',
        '--component-inactive-color': 'hsl(0 0% 55%)',
        '--component-bg': 'hsl(0 0% 5%)',
        '--component-shadow': 'hsl(0 0% 0%)',
        '--component-active-bg': 'hsl(0 0% 15%)',
        '--component-line-inactive-color': 'hsl(0 0% 25%)',
      } as React.CSSProperties}
    >
      <div 
        className="flex justify-around items-center py-2 px-2 mx-2 mb-2 rounded-2xl shadow-2xl border border-white/5"
        style={{ 
          backgroundColor: 'var(--component-bg)',
          boxShadow: '0 -4px 20px -5px var(--component-shadow)'
        }}
      >
        {finalItems.map((item, index) => {
          const isActive = index === activeIndex;
          const IconComponent = item.icon;

          return (
            <button
              key={item.label}
              onClick={() => handleItemClick(index, item.action)}
              ref={(el) => (itemRefs.current[index] = el)}
              className={`
                relative flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-xl
                transition-all duration-300 ease-out min-w-[60px]
                ${isActive 
                  ? 'bg-white/10' 
                  : 'bg-transparent hover:bg-white/5'
                }
              `}
              style={{ '--lineWidth': '0px' } as React.CSSProperties}
            >
              <div 
                className={`
                  relative transition-all duration-300 ease-out
                  ${isActive ? 'animate-dock-bounce' : ''}
                `}
              >
                <IconComponent 
                  className={`
                    w-5 h-5 transition-all duration-300
                    ${isActive 
                      ? 'text-white scale-110' 
                      : 'text-white/50'
                    }
                  `}
                />
              </div>
              
              <span
                ref={(el) => (textRefs.current[index] = el)}
                className={`
                  text-[10px] font-medium transition-all duration-300
                  ${isActive 
                    ? 'text-white opacity-100 translate-y-0' 
                    : 'text-white/50 opacity-70'
                  }
                `}
              >
                {item.label}
              </span>

              {/* Active indicator line */}
              <div 
                className={`
                  absolute -bottom-0.5 h-0.5 rounded-full transition-all duration-300
                  ${isActive 
                    ? 'bg-white w-[var(--lineWidth)]' 
                    : 'bg-transparent w-0'
                  }
                `}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export { MobileDock };
