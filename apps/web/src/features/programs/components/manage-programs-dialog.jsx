import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, IconButton } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { ReorderButtons } from '../../../components/reorder-buttons.jsx';
import { SortableList } from '../../../components/sortable-list.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { useReorder } from '../../../hooks/use-reorder.js';
import { t } from '../../../i18n/i18n.js';
import { deleteProgram, orderPrograms } from '../api/programs-api.js';
import { usePrograms } from '../hooks/use-programs.js';
import styles from './manage-programs-dialog.module.css';
import { ProgramFormDialog } from './program-form-dialog.jsx';

const nameOf = ({ name }) => name;

function ProgramList({ programs, onOpen }) {
  const queryClient = useQueryClient();
  const { listRef, move, moveTo, isSaving, announcement } = useReorder({
    items: programs,
    queryKey: ['programs'],
    save: async (ids) => {
      await orderPrograms(ids);
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    nameOf,
  });
  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <SortableList items={programs} nameOf={nameOf} onMove={(from, to) => moveTo(from, to)} listRef={listRef} className={styles.list} rowClassName={styles.row} disabled={isSaving}>
        {(program, index, handle) => (
          <>
            {handle}
            <div className={styles.name}>
              <strong>{program.name}</strong>
              <p className={styles.count}>{t('{courseCount} khóa học', { courseCount: program.courseCount })}</p>
            </div>
            <div className={styles.actions}>
              <ReorderButtons id={program.id} name={program.name} index={index} count={programs.length} onMove={move} />
              <IconButton icon={Pencil} label={t('Sửa chương trình: {name}', { name: program.name })} onClick={() => onOpen('form', program)} />
              <IconButton icon={Trash2} label={t('Xóa chương trình: {name}', { name: program.name })} disabled={program.courseCount > 0} onClick={() => onOpen('delete', program)} />
            </div>
          </>
        )}
      </SortableList>
    </>
  );
}

export function ManageProgramsDialog({ onClose }) {
  const query = usePrograms();
  const [{ dialog, target }, setOpen] = useState({});
  const close = () => setOpen({});
  return (
    <>
      <Dialog title={t('Chương trình học')} onClose={onClose} wide>
        <p>{t('Thứ tự ở đây là thứ tự hiện trên trang Khóa học. Chỉ xóa được chương trình không còn khóa học.')}</p>
        <QueryView query={query} isEmpty={(programs) => programs.length === 0} empty={<EmptyState title={t('Chưa có chương trình')}>{t('Thêm chương trình để gom các khóa học cùng hướng.')}</EmptyState>}>
          {(programs) => <ProgramList programs={programs} onOpen={(name, program) => setOpen({ dialog: name, target: program })} />}
        </QueryView>
        <DialogActions>
          <Button onClick={onClose}>{t('Đóng')}</Button>
          <Button variant="primary" icon={Plus} onClick={() => setOpen({ dialog: 'form' })}>
            {t('Thêm chương trình')}
          </Button>
        </DialogActions>
      </Dialog>
      {dialog === 'form' && <ProgramFormDialog program={target} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog title={t('Xóa chương trình?')} name={target.name} confirmLabel={t('Xóa chương trình')} remove={() => deleteProgram(target.id)} invalidate={['programs', 'courses']} successMessage={t('Đã xóa chương trình {name}.', { name: target.name })} onClose={close}>
          <p>{t('Chương trình bị xóa hẳn, không khôi phục được.')}</p>
        </DeleteDialog>
      )}
    </>
  );
}
