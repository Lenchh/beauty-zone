import type { JSX } from 'react';
import type { ISpecialist } from '../../../../common/interfaces/ISpecialist';
import specialistStyle from './cardSpecialist.module.scss';
import instance from '../../../../api/request';
import { toastSuccess } from '../../../../toastr/success/toastr-options-success';
import { toastError } from '../../../../toastr/error/toastr-options-error';
import { useAppSelector } from '../../../../featchers/hooks';

interface props {
  specialist: ISpecialist;
  setSpecialists: React.Dispatch<React.SetStateAction<ISpecialist[] | undefined>>;
}

export function CardSpecialist({ specialist, setSpecialists }: props): JSX.Element {
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  const handleDeleteSpecialist = async (e: React.MouseEvent<HTMLButtonElement>, id: number) => {
    try {
      await instance.delete(`/api/specialists/${specialist.id}`);
      setSpecialists((prev) => prev!.filter((item) => item.id !== id));
      toastSuccess('Дані оновлено.', 'Спеціаліста видалено.');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toastError(error, 'Не вдалося видалити спеціаліста:');
    }
  };
  return (
    <div className={specialistStyle.container}>
      <img
        src={specialist.imgUrl}
        alt={`${specialist.name} ${specialist.surname}`}
        className={specialistStyle.avatar}
      />
      <div className={`${specialistStyle.info} ${specialistStyle.scrollStyled}`}>
        <p>{`${specialist.name} ${specialist.surname}`}</p>
        <p className="bold-blue">{specialist.specialty}</p>
        <p className={specialistStyle.experience}>{specialist.experience}</p>
        <p className={specialistStyle.description}>{specialist.description}</p>
        {userInfo?.role === 'admin' && (
          <button
            type="button"
            onClick={(e) => handleDeleteSpecialist(e, specialist.id)}
            className={specialistStyle.deleteButton}
          >
            Видалити спеціаліста
          </button>
        )}
      </div>
    </div>
  );
}
