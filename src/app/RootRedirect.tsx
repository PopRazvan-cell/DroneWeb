import { Navigate } from 'react-router-dom';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Loading } from '@/components/Loading';
import { loadSelectedFarmId, resolveInitialFarmId } from '@/lib/farmStorage';
import { i18n } from '@/lib/i18n';
import { useFarms } from '@/lib/useFarms';

export function RootRedirect() {
  const farmsQuery = useFarms();

  if (farmsQuery.isPending) {
    return <Loading />;
  }

  if (farmsQuery.isError) {
    return <ErrorState error={farmsQuery.error} />;
  }

  const farmId = resolveInitialFarmId(farmsQuery.data.items, loadSelectedFarmId());

  if (!farmId) {
    return (
      <EmptyState title={i18n.empty.noFarmsTitle} description={i18n.empty.noFarmsDescription} />
    );
  }

  return <Navigate to={`/farms/${farmId}/map`} replace />;
}
