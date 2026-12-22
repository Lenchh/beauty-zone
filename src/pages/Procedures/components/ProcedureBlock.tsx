import type { JSX } from 'react';
import { useAppDispatch, useAppSelector } from '../../../featchers/hooks';
import type { IProcedure } from '../../../common/interfaces/IProcedure';
import procedureStyle from '../../AboutPage/Components/CardSpecialist/cardSpecialist.module.scss';
import buttonStyle from '../procedures.module.scss';
import { openModal } from '../../../featchers/slices/modalSlice';
import { Link } from 'react-router-dom';
import instance from '../../../api/request';
import { toastSuccess } from '../../../toastr/success/toastr-options-success';
import { toastError } from '../../../toastr/error/toastr-options-error';

interface props {
  procedure: IProcedure;
  setProcedures: React.Dispatch<React.SetStateAction<IProcedure[] | undefined>>;
}

export function ProcedureBlock({ procedure, setProcedures }: props): JSX.Element {
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const dispatch = useAppDispatch();

  const handleDeleteSpecialist = async (e: React.MouseEvent<HTMLButtonElement>, id: number) => {
    try {
      await instance.delete(`/api/procedures/${procedure.id}`);
      setProcedures((prev) => prev!.filter((item) => item.id !== id));
      toastSuccess('Дані оновлено.', 'Процедуру видалено.');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toastError(error, 'Не вдалося видалити процедуру:');
    }
  };

  const handleClick = () => dispatch(openModal(procedure));
  return (
    <div className={procedureStyle.container}>
      <img src={procedure.imgUrl} alt={procedure.title} className={procedureStyle.avatar} />
      <div className={`${procedureStyle.info} ${procedureStyle.scrollStyled}`}>
        <p>{procedure.title}</p>
        <p className={procedureStyle.experience}>{procedure.duration}</p>
        <p className="bold-blue">{`${procedure.price} грн`}</p>
        <Link
          to={`/procedures/procedure/${procedure.id}`}
          key={procedure.id}
          className={buttonStyle.moreDetails}
          onClick={handleClick}
        >
          Детальніше
        </Link>
        {userInfo?.role === 'admin' && (
          <button
            type="button"
            onClick={(e) => handleDeleteSpecialist(e, procedure.id)}
            className={procedureStyle.deleteButton}
          >
            Видалити процедуру
          </button>
        )}
      </div>
    </div>
  );
}
