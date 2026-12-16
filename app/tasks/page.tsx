"use client"
export default function TasksPage() {
  return <MobileBottomNav />;
}


import { BellIcon, HomeIcon, SearchIcon, UserIcon } from "lucide-react";
import {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationItemIcon,
  BottomNavigationItemLabel,
  BottomNavigationList,
} from "@/components/ui/bottom-navigation";
import { usePathname } from "next/navigation";
import Link from "next/link";

const items = [
  { href: "/", label: "Home", icon: HomeIcon },
  { href: "/search", label: "Search", icon: SearchIcon },
  { href: "/news", label: "News", icon: BellIcon },
  { href: "/profile", label: "Profile", icon: UserIcon },
]
export function MobileBottomNav() {
  const pathname = usePathname()
  return (
    <BottomNavigation className="md:hidden">
      <BottomNavigationList>
        {items.map((item) => (
          <BottomNavigationItem
            key={item.href}
            isActive={pathname === item.href}
            render={<Link href={item.href} />}
          >
            <BottomNavigationItemIcon>
              <item.icon />
            </BottomNavigationItemIcon>
            <BottomNavigationItemLabel>{item.label}</BottomNavigationItemLabel>
          </BottomNavigationItem>
        ))}
      </BottomNavigationList>
    </BottomNavigation>
  )
}