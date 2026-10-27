'use client';

import { CheckIcon, StarIcon, TrashIcon, XIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import type { AdminReview, AdminReviewPage } from '@/lib/admin/api-types';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

type Filter = 'pending' | 'approved' | 'all';
const PAGE_SIZE = 24;

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex text-turmeric-600">
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon
          key={index}
          aria-hidden
          weight={index < rating ? 'fill' : 'regular'}
          className="size-4"
        />
      ))}
    </span>
  );
}

/** The moderation queue: nothing a customer writes appears on /reviews until someone approves it here. */
export function ReviewsScreen() {
  const t = useTranslations('adminContent.reviews');
  const common = useTranslations('adminCommon');
  const format = useFormatter();
  const [status, setStatus] = useState<Filter>('pending');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<AdminReview | null>(null);
  const params = { status, page, pageSize: PAGE_SIZE };
  const listKey = adminKeys.list('reviews', params);
  const reviews = useQuery({
    queryKey: listKey,
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/reviews', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });

  const dropFromPending = (current: unknown, id: string) => {
    const pageData = current as AdminReviewPage | undefined;
    if (!pageData || status !== 'pending') return current;
    return { ...pageData, data: pageData.data.filter((review) => review.id !== id) };
  };
  const approve = useAdminMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/reviews/{id}/approve', { params: { path: { id } } }),
      ),
    successMessage: t('approved'),
    optimistic: { queryKey: listKey, update: dropFromPending },
    invalidate: [adminKeys.resource('reviews')],
  });
  const reject = useAdminMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/reviews/{id}/reject', { params: { path: { id } } }),
      ),
    successMessage: t('rejected'),
    invalidate: [adminKeys.resource('reviews')],
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/reviews/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('reviews')],
    onSuccess: () => {
      setDeleting(null);
    },
  });

  const columns = useMemo<DataTableColumn<AdminReview>[]>(
    () => [
      {
        id: 'review',
        header: t('review'),
        cell: (review) => (
          <div className="flex max-w-xl flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{review.name}</span>
              <Stars rating={review.rating} label={t('rating', { rating: review.rating })} />
            </div>
            <p className="whitespace-pre-line">{review.text}</p>
          </div>
        ),
        csv: (review) => review.text,
      },
      {
        id: 'date',
        header: t('date'),
        hideOnMobile: true,
        cell: (review) =>
          format.dateTime(new Date(review.createdAt), {
            dateStyle: 'medium',
            timeZone: 'Asia/Dhaka',
          }),
        csv: (review) => review.createdAt,
      },
      {
        id: 'status',
        header: t('status'),
        cell: (review) => (
          <StatusPill tone={review.isApproved ? 'success' : 'warning'}>
            {review.isApproved ? t('statusApproved') : t('statusPending')}
          </StatusPill>
        ),
        csv: (review) => (review.isApproved ? 'approved' : 'pending'),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (review) => (
          <div className="flex justify-end gap-1">
            {review.isApproved ? (
              <IconButton
                label={t('rejectNamed', { name: review.name })}
                icon={<XIcon aria-hidden weight="bold" className="size-5" />}
                onClick={() => {
                  reject.mutate(review.id);
                }}
              />
            ) : (
              <IconButton
                label={t('approveNamed', { name: review.name })}
                icon={<CheckIcon aria-hidden weight="bold" className="size-5 text-success" />}
                onClick={() => {
                  approve.mutate(review.id);
                }}
              />
            )}
            <IconButton
              label={t('deleteNamed', { name: review.name })}
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setDeleting(review);
              }}
              className="hover:text-danger"
            />
          </div>
        ),
      },
    ],
    [t, common, format, approve, reject],
  );

  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <div className="mb-4 max-w-md">
        <SegmentedControl
          legend={t('show')}
          name="review-status"
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: 'pending', label: t('filterPending') },
            { value: 'approved', label: t('filterApproved') },
            { value: 'all', label: t('filterAll') },
          ]}
        />
      </div>
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={reviews.data?.data ?? []}
        getRowId={(review) => review.id}
        isLoading={reviews.isPending}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: reviews.data?.meta.total ?? 0,
          onPageChange: setPage,
        }}
        csvFilename="reviews.csv"
        bulkActions={(selected, clear) => (
          <Button
            variant="secondary"
            onClick={() => {
              for (const review of selected) if (!review.isApproved) approve.mutate(review.id);
              clear();
            }}
          >
            <CheckIcon aria-hidden className="size-5" />
            {t('approveSelected')}
          </Button>
        )}
        empty={<AdminEmptyState title={status === 'pending' ? t('emptyPending') : t('empty')} />}
      />
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.name ?? '' })}
        confirmLabel={common('delete')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
        }}
        onClose={() => {
          setDeleting(null);
        }}
      />
    </>
  );
}
