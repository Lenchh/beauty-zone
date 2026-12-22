import { useEffect, useState, type ChangeEvent, type JSX } from 'react';
import modalStyle from './addProcedure.module.scss';
import { useNavigate } from 'react-router-dom';
import { toastInfo } from '../../../toastr/info/toastr-options-info';
import { toastSuccess } from '../../../toastr/success/toastr-options-success';
import { toastError } from '../../../toastr/error/toastr-options-error';
import instance from '../../../api/request';
interface props {
  modalWindow: boolean;
  openModalWindow: React.Dispatch<React.SetStateAction<boolean>>;
}

export function AddProcedureWindow({ openModalWindow }: props): JSX.Element {
  const [newProcedure, setProcedureInfo] = useState({
    title: '',
    price: 100,
    duration: '',
    category: '',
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
      navigate('/procedures');
    }
  };

  const closeWindow = () => {
    openModalWindow(false);
    navigate('/procedures');
  };

  const handleTitleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (/^[а-яА-ЯіІїЇєЄґҐ\s'’-]*$/.test(e.target.value)) {
      const { name, value } = e.target;
      setProcedureInfo((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleDescChange = (e: ChangeEvent<HTMLTextAreaElement> | ChangeEvent<HTMLInputElement>) => {
    if (/^[0-9а-яА-ЯіІїЇєЄґҐ '’.-]*$/.test(e.target.value)) {
      const { name, value } = e.target;
      setProcedureInfo((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePriceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProcedureInfo((prev) => ({ ...prev, [name]: value }));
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
      newProcedure.title.length < 2 ||
      newProcedure.price <= 0 ||
      newProcedure.duration.length <= 0 ||
      newProcedure.category.length <= 0 ||
      newProcedure.description.length <= 0 ||
      !imageFile
    ) {
      toastInfo('Введіть коректні дані.', 'Некоректні дані');
      return;
    }
    console.log(newProcedure);
    const formData = new FormData();
    formData.append('title', newProcedure.title);
    formData.append('price', String(newProcedure.price));
    formData.append('duration', newProcedure.duration);
    formData.append('category', newProcedure.category);
    formData.append('description', newProcedure.description);
    formData.append('image', imageFile);
    try {
      await instance.post('/api/procedures', formData);
      toastSuccess('Дані збережено.', 'Процедуру створено.');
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
        <h2>Додавання нової процедури</h2>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="title"
            placeholder="Назва процедури"
            value={newProcedure.title}
            onChange={handleTitleChange}
            style={isSubmitted && newProcedure.title.length < 2 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }}
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="number"
            name="price"
            placeholder="Ціна процедури"
            value={newProcedure.price}
            onChange={handlePriceChange}
            style={isSubmitted && newProcedure.price <= 0 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }}
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="duration"
            placeholder="Тривалість процедури"
            value={newProcedure.duration}
            onChange={handleDescChange}
            style={
              isSubmitted && newProcedure.duration.length <= 0 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <input
            type="text"
            name="category"
            placeholder="Категорія процедури"
            value={newProcedure.category}
            onChange={handleDescChange}
            style={
              isSubmitted && newProcedure.category.length <= 0 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputContainer}>
          <textarea
            name="description"
            placeholder="Опис процедури"
            value={newProcedure.description}
            onChange={handleDescChange}
            style={
              isSubmitted && newProcedure.description.length <= 0 ? { borderColor: 'red' } : { borderColor: '#2b7fff' }
            }
          />
        </div>
        <div className={modalStyle.inputImgContainer}>
          <label
            className={modalStyle.saveImgButton}
            style={isSubmitted && !imageFile ? { borderColor: 'red' } : { borderColor: '#2b7fff' }}
          >
            <span>+</span> Додати фото
            <input type="file" name="image" accept="image/*" onChange={handleFileChange} />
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
