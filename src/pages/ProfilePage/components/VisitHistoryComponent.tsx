import { useEffect, useState, type JSX } from 'react';
import profileStyle from '../profile.module.scss';
import { toastError } from '../../../toastr/error/toastr-options-error';
import { CancelBookingWindow } from './CancelBookingWindow';
import type { IBooking } from '../../../common/interfaces/IBooking';
import instance from '../../../api/request';
import { useAppSelector } from '../../../featchers/hooks';

export function VisitHistoryComponent(): JSX.Element {
  const [bookingsHistory, setBookingsHistory] = useState<IBooking[]>();
  const [modalWindow, openModalWindow] = useState<IBooking | null>(null);
  const userInfo = useAppSelector((state) => state.auth.userInfo);

  useEffect(() => {
    const fetchBookingsHistory = async () => {
      try {
        const response = await instance.get('/api/bookings');
        setBookingsHistory(response.data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        toastError('Помилка завантаження історіі записів', `${error}`);
      }
    };
    fetchBookingsHistory();
  }, []);

  const futureBookings = bookingsHistory?.filter((b) => b.status === 'active') || [];
  const previousBookings = bookingsHistory?.filter((b) => b.status === 'completed' || b.status === 'cancelled') || [];

  const handleBookingCancelled = (cancelledBookingId: string) => {
    setBookingsHistory((prevBookings) => {
      if (!prevBookings) return undefined;
      return prevBookings.map((booking) =>
        booking.id === cancelledBookingId ? { ...booking, status: 'cancelled' } : booking
      );
    });
  };

  const formatBookingDateTime = (timeISO: string) => {
    const dateObj = new Date(timeISO);
    const formattedDate = dateObj.toLocaleDateString('uk-UA');
    const formattedTime = dateObj.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return `${formattedDate}, ${formattedTime}`;
  };
  return (
    <div className={profileStyle.historyBookingsTable}>
      <div className={profileStyle.futureBookings}>
        <h3>Майбутні записи</h3>
        {futureBookings.length > 0 ? (
          futureBookings.map((booking) => (
            <div key={booking.id} className={profileStyle.bookingCard}>
              {userInfo?.role === 'admin' ? (
                <p>
                  {formatBookingDateTime(booking.time)} – {booking.procedure.title} –{' '}
                  {booking.user
                    ? `${booking.user.name} ${booking.user.surname} (${booking.user.email})`
                    : `${booking.guestName} ${booking.guestSurname} (+380${booking.guestPhone})`}
                </p>
              ) : (
                <p>
                  {formatBookingDateTime(booking.time)} — {booking.procedure.title}
                </p>
              )}
              <button onClick={() => openModalWindow(booking)}>Скасувати</button>
            </div>
          ))
        ) : (
          <div className={profileStyle.bookingCard}>
            <p>Тут будуть майбутні записи</p>
          </div>
        )}
      </div>
      <div className={profileStyle.previousBookings}>
        <h3>Минулі записи</h3>
        {previousBookings.length > 0 ? (
          previousBookings.map((booking) => (
            <div key={booking.id} className={profileStyle.bookingCard}>
              {userInfo?.role === 'admin' ? (
                <p>
                  {formatBookingDateTime(booking.time)} – {booking.procedure.title} –{' '}
                  {booking.user
                    ? `${booking.user.name} ${booking.user.surname} (${booking.user.email})`
                    : `${booking.guestName} ${booking.guestSurname} (+380${booking.guestPhone})`}
                  {booking.status === 'cancelled' && ' — СКАСОВАНО'}
                </p>
              ) : (
                <p>
                  {formatBookingDateTime(booking.time)} — {booking.procedure.title}
                  {booking.status === 'cancelled' && ' — СКАСОВАНО'}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className={profileStyle.bookingCard}>
            <p>Тут будуть минулі записи</p>
          </div>
        )}
      </div>
      {modalWindow && (
        <CancelBookingWindow
          infoBooking={modalWindow}
          openModalWindow={openModalWindow}
          handleBookingCancelled={handleBookingCancelled}
        />
      )}
    </div>
  );
}
