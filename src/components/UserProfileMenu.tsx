import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { UserCircle, Settings, User, LogOut, Shield, Calendar, CreditCard, ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const UserProfileMenu: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      setShowLogoutDialog(false);
      await signOut();
      toast({
        title: "Başarıyla çıkış yapıldı",
        description: "Tekrar görüşmek üzere!",
      });
      // Force a full page reload to reset all state cleanly
      window.location.href = '/';
    } catch (error) {
      toast({
        title: "Hata",
        description: "Çıkış yapılırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const getUserInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  const getUserRole = () => {
    return user?.user_metadata?.user_type || 'client';
  };

  const getUserName = () => {
    return user?.user_metadata?.name || user?.email?.split('@')[0] || 'Kullanıcı';
  };

  const getRoleLabel = (role: string) => {
    if (isAdmin) return { label: 'Admin', color: 'bg-yellow-500' };
    switch (role) {
      case 'lawyer':
        return { label: 'Avukat', color: 'bg-blue-500' };
      case 'client':
        return { label: 'Müvekkil', color: 'bg-green-500' };
      case 'admin':
        return { label: 'Admin', color: 'bg-yellow-500' };
      default:
        return { label: 'Kullanıcı', color: 'bg-gray-500' };
    }
  };

  const [isAdmin, setIsAdmin] = React.useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [mobileRoleLabel, setMobileRoleLabel] = React.useState("");

  React.useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) return;
      
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .single();
      
      setIsAdmin(!!data);
    };
    
    checkAdminRole();
  }, [user]);

  if (!user) return null;

  const userRole = getUserRole();
  const roleInfo = getRoleLabel(userRole);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full group">
          <Avatar className="h-10 w-10 ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all duration-300">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {getUserInitials(user.email || '')}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-background z-50" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium leading-none">
                {getUserName()}
              </p>
              <Badge className={`${roleInfo.color} text-white text-xs`}>
                {roleInfo.label}
              </Badge>
            </div>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Shield className="w-3 h-3" />
              <span>Son giriş: {new Date().toLocaleDateString('tr-TR')}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        {/* Navigation based on user role */}
        
        {userRole === 'lawyer' && (
          <>
            <DropdownMenuItem asChild>
              <Link to="/avukat-dashboard" className="flex items-center w-full">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Avukat Paneli</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/avukat-dashboard" className="flex items-center w-full">
                <CreditCard className="mr-2 h-4 w-4" />
                <span>Kazançlarım</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        
        {userRole === 'client' && (
          <>
            <DropdownMenuItem asChild>
              <Link to="/musvekkil-dashboard" className="flex items-center w-full">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Müvekkil Paneli</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/avukat-ara" className="flex items-center w-full">
                <User className="mr-2 h-4 w-4" />
                <span>Avukat Ara</span>
              </Link>
            </DropdownMenuItem>
          </>
        )}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild>
          <Link to="/profil" className="flex items-center w-full">
            <User className="mr-2 h-4 w-4" />
            <span>Profil Bilgileri</span>
          </Link>
        </DropdownMenuItem>
        
        {isAdmin && (
          <DropdownMenuItem asChild>
            <Link to="/admin-dashboard" className="flex items-center w-full">
              <ShieldCheck className="mr-2 h-4 w-4 text-yellow-600" />
              <span className="font-semibold text-yellow-600">Admin Paneli</span>
            </Link>
          </DropdownMenuItem>
        )}
        
        <DropdownMenuItem asChild>
          <Link to="/ayarlar" className="flex items-center w-full">
            <Settings className="mr-2 h-4 w-4" />
            <span>Ayarlar</span>
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          className="text-red-600 focus:text-red-600 cursor-pointer"
          onClick={() => setShowLogoutDialog(true)}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Çıkış Yap</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Çıkış Yap</AlertDialogTitle>
            <AlertDialogDescription>
              Hesabınızdan çıkış yapmak istediğinizden emin misiniz?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleSignOut}>
              Çıkış Yap
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DropdownMenu>
  );
};

export default UserProfileMenu;
