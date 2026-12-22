import { useEffect, useState, type ChangeEvent, type JSX } from 'react';
import modalStyle from './addSpecialist.module.scss';
import { useNavigate } from 'react-router-dom';
import { toastInfo } from '../../../../toastr/info/toastr-options-info';
import { toastSuccess } from '../../../../toastr/success/toastr-options-success';
import instance from '../../../../api/request';
import { toastError } from '../../../../toastr/error/toastr-options-error';

interface props {
  modalWindow: boolean;
  openModalWindow: React.Dispatch<React.SetStateAction<boolean>>;
}

export function AddSpecialistModal({ openModalWindow }: props): JSX.Element {
  const [newSpecialist, setSpecialistInfo] = useState({
    name: '',
    surname: '',
    specialty: '',
    experience: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!imageFile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  const clickToClose = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      openModalWindow(false);
      navigate('/aboutUs');
    }
  };

  const closeWindow = () => {
    openModalWindow(false);
    navigate('/aboutUs');
  };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (/^[а-яА-ЯіІїЇєЄґҐ\s'’-]*$/.test(e.target.value)) {
      const { name, value } = e.target;
      setSpecialistInfo((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleExperienceChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (/^[0-9а-яА-ЯіІїЇєЄґҐ '’-]*$/.test(e.target.value)) {
      setSpecialistInfo((prev) => ({ ...prev, experience: e.target.value }));
    }
  };

  const handleDescChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (/^[0-9а-яА-ЯіІїЇєЄґҐ '’.-]*$/.test(e.target.value)) {
      setSpecialistInfo((prev) => ({ ...prev, description: e.target.value }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!file.type.startsWith('image/')) {
      toastInfo('Оберіть файл зображення (JPG, PNG, WebP тощо).', 'Некоректний файл');
      e.target.value = '';
      setImageFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toastInfo('Розмір зображення не повинен перевищувати 5 МБ.', 'Завеликий файл');
      e.target.value = '';
      setImageFile(null);
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async () => {
    setIsSubmitted(true);
    if (
      newSpecialist.name.length < 2 ||
      newSpecialist.surname.length < 3 ||
      newSpecialist.specialty.length < 5 ||
      newSpecialist.experience.length <= 0 ||
      newSpecialist.description.length < 10 ||
      !imageFile
    ) {
      toastInfo('Введіть коректні дані.', 'Некоректні дані');
      return;
    }
    console.log(newSpecialist);
    const formData = new FormData();
    formData.append('name', newSpecialist.name);
    formData.append('surname', newSpecialist.surname);
    formData.append('specialty', newSpecialist.specialty);
    formData.append('experience', newSpecialist.experience);
    formData.append('description', newSpecialist.description);
    formData.append('image', imageFile);
    try {
      await instance.post('/api/specialists', formData);
      toastSuccess('Дані збережено.', 'Спеціаліста створено.');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toastError(error, 'Помилка завантаження даних:');
    }
    closeWindow();
  };

  return (
    <div className={modalStyle.modal} onClick={clickToClose}>
      <div className={`${modalStyle.content} ${modalStyle.scrollStyled}`}>
        <button className={modalStyle.close} onClick={closeWindow}>
          &times;
        </button>
        <h2>Додавання нового спеціаліста</h2>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="name"
            placeholder="Iм'я спеціаліста"
            value={newSpecialist.name}
            onChange={handleNameChange}
            style={isSubmitted && newSpecialist.name.length < 2 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }}
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="surname"
            placeholder="Прізвище спеціаліста"
            value={newSpecialist.surname}
            onChange={handleNameChange}
            style={
              isSubmitted && newSpecialist.surname.length < 3 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="specialty"
            placeholder="Спеціальність"
            value={newSpecialist.specialty}
            onChange={handleNameChange}
            style={
              isSubmitted && newSpecialist.specialty.length < 5 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="experience"
            placeholder="Досвід роботи"
            value={newSpecialist.experience}
            onChange={handleExperienceChange}
            style={
              isSubmitted && newSpecialist.experience.length <= 0 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <textarea
            name="description"
            placeholder="Трохи інформації про спеціаліста"
            value={newSpecialist.description}
            onChange={handleDescChange}
            style={
              isSubmitted && newSpecialist.description.length < 10 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputImgContainer}>
          <label className={modalStyle.saveImgButton}>
            <span>+</span> Додати фото
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleFileChange}
              style={isSubmitted && !imageFile ? { borderColor: 'red' } : { borderColor: '#2b7fff' }}
            />
          </label>
          {previewUrl && <img src={previewUrl} alt="recipe image" className={modalStyle.previewImg} />}
        </div>
        <button type="button" onClick={handleSubmit} className={modalStyle.saveButton}>
          Зберегти
        </button>
      </div>
    </div>
  );
}
