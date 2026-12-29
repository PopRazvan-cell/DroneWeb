import { AppShell, Box, Burger, Group, NavLink, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useEffect } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/ErrorState';
import { FarmSelector } from '@/components/FarmSelector';
import { i18n } from '@/lib/i18n';
import { loadSelectedFarmId, resolveInitialFarmId, saveSelectedFarmId } from '@/lib/farmStorage';
import { useFarms } from '@/lib/useFarms';

type FarmSection = 'map' | 'parcels' | 'flights';

function getFarmSection(pathname: string): FarmSection | null {
  const match = /^\/farms\/[^/]+\/(map|parcels|flights)(?:\/|$)/.exec(pathname);
  const section = match?.[1];

  if (section === 'map' || section === 'parcels' || section === 'flights') {
    return section;
  }

  return null;
}

export function AppShellLayout() {
  const [opened, { toggle, close }] = useDisclosure();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const farmsQuery = useFarms();
  const farms = farmsQuery.data?.items ?? [];

  const routeFarmId = params.farmId ?? null;
  const savedFarmId = loadSelectedFarmId();
  const currentFarmId = routeFarmId ?? resolveInitialFarmId(farms, savedFarmId);
  const currentSection = getFarmSection(pathname);

  useEffect(() => {
    if (currentFarmId) {
      saveSelectedFarmId(currentFarmId);
    }
  }, [currentFarmId]);

  const farmOptions = farms.map((farm) => ({ value: farm.id, label: farm.name }));
  const farmBase = currentFarmId ? `/farms/${currentFarmId}` : null;

  const navItems = [
    {
      key: 'farms',
      label: i18n.nav.farms,
      to: farmBase ? `${farmBase}/map` : '/',
      active: currentSection === 'map' || pathname === '/',
    },
    {
      key: 'parcels',
      label: i18n.nav.parcels,
      to: farmBase ? `${farmBase}/parcels` : '/',
      active: currentSection === 'parcels' || pathname.startsWith('/parcels'),
    },
    {
      key: 'flights',
      label: i18n.nav.flights,
      to: farmBase ? `${farmBase}/flights` : '/',
      active: currentSection === 'flights' || pathname.startsWith('/flights'),
    },
    {
      key: 'analyses',
      label: i18n.nav.analyses,
      to: '/analyses',
      active: pathname === '/analyses',
    },
    {
      key: 'reports',
      label: i18n.nav.reports,
      to: '/reports',
      active: pathname === '/reports',
    },
  ];

  const handleFarmChange = (farmId: string) => {
    saveSelectedFarmId(farmId);
    navigate(`/farms/${farmId}/${currentSection ?? 'map'}`);
  };

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={0}
    >
      <AppShell.Header>
        <Group h="100%" px="md" gap="sm" wrap="nowrap" justify="space-between">
          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label={opened ? i18n.layout.closeMenu : i18n.layout.openMenu}
            />
            <Text fw={700} size="lg" visibleFrom="sm" style={{ whiteSpace: 'nowrap' }}>
              {i18n.app.title}
            </Text>
          </Group>
          <Box style={{ flex: '0 1 280px', minWidth: 0 }}>
            <FarmSelector
              farms={farmOptions}
              value={currentFarmId}
              onChange={handleFarmChange}
              disabled={farmsQuery.isPending || farms.length === 0}
            />
          </Box>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs">
        <Stack component="nav" aria-label={i18n.nav.label} gap={4}>
          {navItems.map((item) => (
            <NavLink
              key={item.key}
              component={RouterLink}
              to={item.to}
              label={item.label}
              active={item.active}
              onClick={close}
            />
          ))}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main style={{ minWidth: 0, backgroundColor: 'var(--mantine-color-gray-0)' }}>
        <Box p={{ base: 'sm', sm: 'md' }} style={{ minWidth: 0 }}>
          {farmsQuery.isError ? <ErrorState error={farmsQuery.error} /> : <Outlet />}
        </Box>
      </AppShell.Main>
    </AppShell>
  );
}
