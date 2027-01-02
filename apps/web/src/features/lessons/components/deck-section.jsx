import { useState } from 'react';
import { CircleAlert, Eye, FileText, Images, LoaderCircle, Pencil, Plus, Presentation, Printer, Replace, RotateCw, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Alert } from '../../../components/alert.jsx';
import { Badge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { Section } from '../../../components/section.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useReorder } from '../../../hooks/use-reorder.js';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { addDeck, deckPdfUrl, deleteDeck, orderDecks, renameDeck, replaceDeck, retryDeck } from '../api/lessons-api.js';
import styles from './deck-section.module.css';
import { DeckView } from './deck-view.jsx';
import rowStyles from './lesson-rows.module.css';
import { SlideUploadForm } from './slide-upload-form.jsx';

const KINDS = {
  pptx: { icon: Presentation, label: t('PowerPoint') },
  pdf: { icon: FileText, label: t('PDF') },
  images: { icon: Images, label: t('Ảnh') },
};
const SECTIONS = {
  content: {
    title: t('Tệp nội dung học'),
    description: t('Học sinh xem từng trang ngay trong bài để học. Nằm ở đầu bài học.'),
    empty: t('Chưa có tệp. Thêm PowerPoint, PDF hoặc ảnh làm bài giảng.'),
  },
  practice: {
    title: t('Tệp thực hành'),
    description: t('Học sinh xem, in hoặc tải về để làm theo. Nằm ở phần Thực hành của bài học.'),
    empty: t('Chưa có tệp. Thêm hướng dẫn lắp ráp, phiếu bài tập dạng PDF, PowerPoint hoặc ảnh.'),
  },
};
const CHANGED = ['lesson', 'lessons'];
const nameOf = ({ name }) => name;

function AddDialog({ lessonId, section, onClose }) {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <Dialog title={t('Thêm {name}', { name: SECTIONS[section].title.toLowerCase() })} onClose={onClose} busy={isBusy} wide>
      <SlideUploadForm
        nameField={{ label: t('Tên hiển thị'), hint: t('Học sinh thấy tên này trong bài học.') }}
        submitLabel={t('Thêm vào bài')}
        upload={(files, options) => addDeck(lessonId, section, files, options)}
        invalidate={CHANGED}
        successMessage={t('Đã thêm tệp, đang chuyển đổi.')}
        onBusyChange={setIsBusy}
        onDone={onClose}
        onCancel={onClose}
      />
    </Dialog>
  );
}

function ReplaceDialog({ deck, onClose }) {
  const [isBusy, setIsBusy] = useState(false);
  return (
    <Dialog title={t('Thay tệp: {name}', { name: deck.name })} onClose={onClose} busy={isBusy} wide>
      {deck.count > 0 && <Alert>{t('Học sinh vẫn xem được bản cũ cho tới khi bản mới chuyển đổi xong.')}</Alert>}
      <SlideUploadForm
        submitLabel={t('Thay tệp')}
        upload={(files, options) => replaceDeck(deck.id, files, options)}
        invalidate={CHANGED}
        successMessage={t('Đã thay tệp, đang chuyển đổi.')}
        onBusyChange={setIsBusy}
        onDone={onClose}
        onCancel={onClose}
      />
    </Dialog>
  );
}

function RenameDialog({ deck, onClose }) {
  const { values, bind } = useForm({ name: deck.name });
  const mutation = useApiMutation(() => renameDeck(deck.id, values.name.trim()), {
    invalidate: CHANGED,
    toastError: false,
    successMessage: t('Đã đổi tên tệp.'),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['name']);
  return (
    <Dialog title={t('Đổi tên tệp')} onClose={onClose} busy={mutation.isPending}>
      <Form errors={errors.fields} onSubmit={() => errors.check({ name: !values.name.trim() && t('Nhập tên tệp.') }) && mutation.mutate()}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label={t('Tên hiển thị')} required maxLength={200} error={errors.fields.name} {...bind('name')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Lưu')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

function DeckStatus({ deck }) {
  if (deck.status === 'processing') return <Badge icon={LoaderCircle}>{t('Đang chuyển đổi')}</Badge>;
  if (deck.status === 'failed') {
    return (
      <Badge tone="error" icon={CircleAlert}>
        {t('Lỗi chuyển đổi')}
      </Badge>
    );
  }
  return null;
}

function DeckList({ lesson, section, decks }) {
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: decks,
    queryKey: ['lesson', lesson.id],
    save: (ids) => orderDecks(lesson.id, section, ids),
    nameOf,
    merge: (current, ordered) => ({ ...current, slideDecks: [...current.slideDecks.filter((deck) => deck.section !== section), ...ordered] }),
  });
  const retry = useApiMutation((deck) => retryDeck(deck.id), { invalidate: CHANGED, successMessage: t('Đang chuyển đổi lại.') });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={decks} nameOf={nameOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={rowStyles.list} rowClassName={rowStyles.row} disabled={isSaving}>
        {(deck, index, handle) => {
          const { icon: Icon, label } = KINDS[deck.kind];
          const open = (name) => () => setOpen({ dialog: name, target: deck });
          return (
            <>
              {handle}
              <span className={rowStyles.position}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <div className={rowStyles.body}>
                <div className={rowStyles.main}>
                  <p className={styles.name}>{deck.name}</p>
                  <p className={rowStyles.detail}>
                    {label}
                    {deck.count > 0 && t(', {count} trang', { count: deck.count })}{t('. Tệp gốc: {sourceName}', { sourceName: deck.sourceName })}
                  </p>
                </div>
                <div className={rowStyles.tags} aria-live="polite">
                  <DeckStatus deck={deck} />
                </div>
              </div>
              <div className={cx(rowStyles.side, rowStyles.flush)}>
                <ReorderButtons id={deck.id} name={deck.name} index={index} count={decks.length} onMove={move} />
                <ActionMenu
                  label={t('Thao tác: {name}', { name: deck.name })}
                  items={[
                    deck.count > 0 && { label: t('Xem trước'), icon: Eye, onSelect: open('view') },
                    deck.canPrint && { label: t('Mở để in'), icon: Printer, onSelect: () => window.open(deckPdfUrl(deck.id), '_blank', 'noopener') },
                    { label: t('Đổi tên'), icon: Pencil, onSelect: open('rename') },
                    { label: t('Thay tệp'), icon: Replace, onSelect: open('replace') },
                    { label: t('Xóa'), icon: Trash2, danger: true, onSelect: open('delete') },
                  ]}
                />
              </div>
              {deck.status === 'failed' && (
                <Alert tone="error" className={styles.problem}>
                  <p>{deck.errorMessage}</p>
                  <div className={styles.fixes}>
                    <Button icon={RotateCw} loading={retry.isPending} onClick={() => retry.mutate(deck)}>
                      {t('Thử lại')}
                    </Button>
                    <Button icon={Replace} onClick={open('replace')}>
                      {t('Thay tệp khác')}
                    </Button>
                  </div>
                </Alert>
              )}
            </>
          );
        }}
      </SortableList>
      {dialog === 'view' && (
        <Dialog title={target.name} onClose={close} wide>
          <DeckView deck={target} />
        </Dialog>
      )}
      {dialog === 'rename' && <RenameDialog deck={target} onClose={close} />}
      {dialog === 'replace' && <ReplaceDialog deck={target} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog title={t('Xóa tệp?')} name={target.name} confirmLabel={t('Xóa tệp')} remove={() => deleteDeck(target.id)} invalidate={CHANGED} successMessage={t('Đã xóa tệp.')} onClose={close}>
          <p>{t('Tệp bị xóa khỏi bài học và không khôi phục được. Các tệp khác giữ nguyên.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}

export function DeckSection({ lesson, section }) {
  const [isAdding, setIsAdding] = useState(false);
  const { title, description, empty } = SECTIONS[section];
  const decks = lesson.slideDecks.filter((deck) => deck.section === section);
  return (
    <Section
      title={title}
      description={description}
      actions={
        <Button icon={Plus} onClick={() => setIsAdding(true)} aria-label={t('Thêm tệp vào {title}', { title: title.toLowerCase() })}>
          {t('Thêm tệp')}
        </Button>
      }
    >
      {decks.length > 0 ? <DeckList lesson={lesson} section={section} decks={decks} /> : <p className={styles.empty}>{empty}</p>}
      {isAdding && <AddDialog lessonId={lesson.id} section={section} onClose={() => setIsAdding(false)} />}
    </Section>
  );
}
