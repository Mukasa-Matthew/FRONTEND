import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
	Menu, 
	X, 
	Home, 
	Users, 
	User, 
	Settings, 
	LogOut,
	ChevronDown,
	Bell,
	Search,
	MapPin,
	CreditCard,
	MessageSquare,
	DollarSign,
	Package,
	BarChart3,
	Server,
	Building2,
	Sparkles,
	Zap,
} from 'lucide-react';

const Layout = () => {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	// Build navigation by role. Super Admin gets no sidebar items.
	const navigation = user?.role === 'superadmin' ? [] : user?.role === 'admin' ? [
		{ name: 'Dashboard', href: '/admin', icon: Home, color: 'from-blue-500 to-cyan-500' },
		{ name: 'Users', href: '/admin/users', icon: Users, color: 'from-purple-500 to-pink-500' },
		{ name: 'Hostel Monitoring', href: '/admin/hostels', icon: Building2, color: 'from-emerald-500 to-teal-500' },
		{ name: 'Financial Overview', href: '/admin/financial-overview', icon: DollarSign, color: 'from-amber-500 to-orange-500' },
		{ name: 'Room Management', href: '/admin/room-management', icon: Building2, color: 'from-blue-500 to-indigo-500' },
		{ name: 'Analytics', href: '/admin/analytics', icon: BarChart3, color: 'from-indigo-500 to-blue-500' },
		{ name: 'System Status', href: '/admin/system-status', icon: Server, color: 'from-slate-500 to-gray-500' },
		{ name: 'System Settings', href: '/admin/system-settings', icon: Settings, color: 'from-neutral-500 to-stone-500' },
	] : [
		{ name: 'Dashboard', href: '/client', icon: Home, color: 'from-blue-500 to-cyan-500' },
		{ name: 'Profile', href: '/client/profile', icon: User, color: 'from-purple-500 to-pink-500' },
		{ name: 'Student Registration', href: '/client/students/register', icon: Users, color: 'from-emerald-500 to-teal-500' },
		{ name: 'Student Management', href: '/client/students', icon: Users, color: 'from-cyan-500 to-blue-500' },
		{ name: 'Room Assignment', href: '/client/rooms', icon: MapPin, color: 'from-orange-500 to-red-500' },
		{ name: 'Room Management', href: '/client/room-management', icon: Building2, color: 'from-blue-500 to-indigo-500' },
		{ name: 'Payments', href: '/client/payments', icon: CreditCard, color: 'from-green-500 to-emerald-500' },
		{ name: 'Communication', href: '/client/communication', icon: MessageSquare, color: 'from-indigo-500 to-purple-500' },
		{ name: 'Expenses', href: '/client/expenses', icon: DollarSign, color: 'from-yellow-500 to-amber-500' },
		{ name: 'Inventory', href: '/client/inventory', icon: Package, color: 'from-pink-500 to-rose-500' },
		{ name: 'Reports', href: '/client/reports', icon: BarChart3, color: 'from-violet-500 to-purple-500' },
	];

	const hasSidebar = navigation.length > 0;

	const isActiveRoute = (href) => {
		if (href === '/admin' && location.pathname === '/admin') return true;
		if (href === '/admin/users' && location.pathname === '/admin/users') return true;
		if (href === '/admin/hostels' && location.pathname === '/admin/hostels') return true;
		if (href === '/admin/financial-overview' && location.pathname === '/admin/financial-overview') return true;
		if (href === '/admin/room-management' && location.pathname === '/admin/room-management') return true;
		if (href === '/admin/analytics' && location.pathname === '/admin/analytics') return true;
		if (href === '/admin/system-status' && location.pathname === '/admin/system-status') return true;
		if (href === '/admin/system-settings' && location.pathname === '/admin/system-settings') return true;
		if (href === '/client' && location.pathname === '/client') return true;
		if (href === '/client/students/register' && location.pathname === '/client/students/register') return true;
		if (href === '/client/students' && location.pathname.startsWith('/client/students')) return true;
		if (href === '/client/rooms' && location.pathname === '/client/rooms') return true;
		if (href === '/client/room-management' && location.pathname === '/client/room-management') return true;
		if (href === '/client/payments' && location.pathname === '/client/payments') return true;
		if (href === '/client/communication' && location.pathname === '/client/communication') return true;
		if (href === '/client/expenses' && location.pathname === '/client/expenses') return true;
		if (href === '/client/inventory' && location.pathname === '/client/inventory') return true;
		if (href === '/client/reports' && location.pathname === '/client/reports') return true;
		return location.pathname.startsWith(href);
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
			{/* Mobile sidebar */}
			{hasSidebar && (
				<div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
					<div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
					<div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white/95 backdrop-blur-md border-r border-white/20 shadow-2xl">
						<div className="flex h-20 items-center justify-between px-6 border-b border-white/20">
							<div className="flex items-center space-x-3">
								<div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center">
									<Sparkles className="h-6 w-6 text-white" />
								</div>
								<h1 className="text-xl font-bold text-gradient">YOP Dashboard</h1>
							</div>
							<button
								onClick={() => setSidebarOpen(false)}
								className="text-neutral-400 hover:text-neutral-600 transition-colors"
							>
								<X className="h-6 w-6" />
							</button>
						</div>
						<nav className="flex-1 space-y-2 px-4 py-6">
							{navigation.map((item) => {
								const Icon = item.icon;
								const isActive = isActiveRoute(item.href);
								return (
									<a
										key={item.name}
										href={item.href}
										className={`group flex items-center px-4 py-3 text-sm font-semibold rounded-2xl transition-all duration-300 ${
											isActive
												? `bg-gradient-to-r ${item.color} text-white shadow-glow transform scale-105`
												: 'text-neutral-600 hover:bg-white/60 hover:text-neutral-900 hover:shadow-md hover:-translate-y-1'
										}`}
									>
										<Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-neutral-500 group-hover:text-neutral-700'}`} />
										{item.name}
									</a>
								);
							})}
						</nav>
					</div>
				</div>
			)}

			{/* Desktop sidebar */}
			{hasSidebar && (
				<div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
					<div className="flex flex-col flex-grow bg-white/95 backdrop-blur-md border-r border-white/20 shadow-2xl">
						<div className="flex h-20 items-center px-8 border-b border-white/20">
							<div className="flex items-center space-x-3">
								<div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center shadow-glow">
									<Sparkles className="h-7 w-7 text-white" />
								</div>
								<h1 className="text-2xl font-bold text-gradient">YOP Dashboard</h1>
							</div>
						</div>
						<nav className="flex-1 space-y-2 px-6 py-8">
							{navigation.map((item) => {
								const Icon = item.icon;
								const isActive = isActiveRoute(item.href);
								return (
									<a
										key={item.name}
										href={item.href}
										className={`group flex items-center px-4 py-3 text-sm font-semibold rounded-2xl transition-all duration-300 ${
											isActive
												? `bg-gradient-to-r ${item.color} text-white shadow-glow transform scale-105`
												: 'text-neutral-600 hover:bg-white/60 hover:text-neutral-900 hover:shadow-md hover:-translate-y-1'
										}`}
									>
										<Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-neutral-500 group-hover:text-neutral-700'}`} />
										{item.name}
									</a>
								);
							})}
						</nav>
						
						{/* Sidebar Footer */}
						<div className="p-6 border-t border-white/20">
							<div className="bg-gradient-to-r from-neutral-50 to-neutral-100 rounded-2xl p-4">
								<div className="flex items-center space-x-3">
									<div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center">
										<Zap className="h-5 w-5 text-white" />
									</div>
									<div>
										<p className="text-sm font-semibold text-neutral-900">System Status</p>
										<p className="text-xs text-neutral-600">All systems operational</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Main content */}
			<div className={hasSidebar ? 'lg:pl-72' : ''}>
				{/* Top navigation */}
				<div className="sticky top-0 z-40 flex h-20 shrink-0 items-center gap-x-4 border-b border-white/20 bg-white/80 backdrop-blur-md px-6 shadow-soft-glow sm:gap-x-6 lg:px-8">
					{hasSidebar && (
						<button
							type="button"
							className="-m-2.5 p-2.5 text-neutral-700 hover:text-neutral-900 lg:hidden transition-colors"
							onClick={() => setSidebarOpen(true)}
						>
							<Menu className="h-6 w-6" />
						</button>
					)}

					{/* Search */}
					<div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
						<div className="relative flex flex-1 max-w-lg">
							<div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
								<Search className="h-5 w-5 text-neutral-400" />
							</div>
							<input
								type="text"
								className="block h-12 w-full rounded-2xl border-0 bg-neutral-50/50 py-0 pl-12 pr-4 text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all duration-200 sm:text-sm"
								placeholder="Search anything..."
							/>
						</div>
					</div>

					{/* Right side */}
					<div className="flex items-center gap-x-4 lg:gap-x-6">
						{/* Notifications */}
						<button className="relative p-3 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-xl transition-all duration-200">
							<Bell className="h-6 w-6" />
							<span className="absolute top-2 right-2 block h-3 w-3 rounded-full bg-gradient-to-r from-error-400 to-error-500 animate-pulse"></span>
						</button>

						{/* Profile dropdown */}
						<div className="relative">
							<button
								onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
								className="flex items-center gap-x-4 text-sm font-semibold text-neutral-700 hover:text-neutral-900 transition-colors"
							>
								<div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center text-white font-bold shadow-glow">
									{user?.username?.charAt(0).toUpperCase()}
								</div>
								<span className="hidden lg:block">{user?.username}</span>
								<ChevronDown className={`h-4 w-4 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
							</button>

							{profileDropdownOpen && (
								<div className="absolute right-0 z-10 mt-3 w-56 origin-top-right rounded-2xl bg-white/95 backdrop-blur-md py-2 shadow-2xl ring-1 ring-black/5 focus:outline-none border border-white/20">
									<div className="px-4 py-3 border-b border-neutral-100">
										<p className="text-sm font-semibold text-neutral-900">{user?.username}</p>
										<p className="text-xs text-neutral-500 capitalize">{user?.role}</p>
									</div>
									<a
										href="/profile"
										className="flex items-center px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
									>
										<User className="mr-3 h-4 w-4 text-neutral-500" />
										Profile
									</a>
									<a
										href="/settings"
										className="flex items-center px-4 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
									>
										<Settings className="mr-3 h-4 w-4 text-neutral-500" />
										Settings
									</a>
									<button
										onClick={handleLogout}
										className="flex w-full items-center px-4 py-3 text-sm text-error-600 hover:bg-error-50 transition-colors"
									>
										<LogOut className="mr-3 h-4 w-4" />
										Sign out
									</button>
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Page content */}
				<main className="py-8">
					<div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
};

export default Layout;
