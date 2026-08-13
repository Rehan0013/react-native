import React, { createContext, useContext, useState, useCallback } from 'react';
import { AlertModal, AlertType, AlertButton } from '../components/ui/AlertModal';

export interface ShowAlertOptions {
  title: string;
  message?: string;
  type?: AlertType;
  buttons?: AlertButton[];
}

export interface ShowConfirmOptions {
  title: string;
  message?: string;
  type?: AlertType;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface AlertContextType {
  showAlert: (options: ShowAlertOptions) => void;
  showConfirm: (options: ShowConfirmOptions) => void;
  showSuccess: (title: string, message?: string, onOk?: () => void) => void;
  showError: (title: string, message?: string, onOk?: () => void) => void;
  showWarning: (title: string, message?: string, onOk?: () => void) => void;
  showInfo: (title: string, message?: string, onOk?: () => void) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState<ShowAlertOptions>({
    title: '',
    message: '',
    type: 'info',
    buttons: [{ text: 'OK' }],
  });

  const hideAlert = useCallback(() => {
    setVisible(false);
  }, []);

  const showAlert = useCallback((options: ShowAlertOptions) => {
    setAlertConfig({
      title: options.title,
      message: options.message,
      type: options.type || 'info',
      buttons: options.buttons || [{ text: 'OK' }],
    });
    setVisible(true);
  }, []);

  const showConfirm = useCallback(
    ({
      title,
      message,
      type = 'danger',
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      onConfirm,
      onCancel,
    }: ShowConfirmOptions) => {
      showAlert({
        title,
        message,
        type,
        buttons: [
          {
            text: cancelText,
            style: 'cancel',
            onPress: onCancel,
          },
          {
            text: confirmText,
            style: type === 'danger' ? 'destructive' : 'default',
            onPress: onConfirm,
          },
        ],
      });
    },
    [showAlert]
  );

  const showSuccess = useCallback(
    (title: string, message?: string, onOk?: () => void) => {
      showAlert({
        title,
        message,
        type: 'success',
        buttons: [{ text: 'OK', onPress: onOk }],
      });
    },
    [showAlert]
  );

  const showError = useCallback(
    (title: string, message?: string, onOk?: () => void) => {
      showAlert({
        title,
        message,
        type: 'danger',
        buttons: [{ text: 'OK', onPress: onOk }],
      });
    },
    [showAlert]
  );

  const showWarning = useCallback(
    (title: string, message?: string, onOk?: () => void) => {
      showAlert({
        title,
        message,
        type: 'warning',
        buttons: [{ text: 'OK', onPress: onOk }],
      });
    },
    [showAlert]
  );

  const showInfo = useCallback(
    (title: string, message?: string, onOk?: () => void) => {
      showAlert({
        title,
        message,
        type: 'info',
        buttons: [{ text: 'OK', onPress: onOk }],
      });
    },
    [showAlert]
  );

  return (
    <AlertContext.Provider
      value={{ showAlert, showConfirm, showSuccess, showError, showWarning, showInfo, hideAlert }}
    >
      {children}
      <AlertModal
        visible={visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        buttons={alertConfig.buttons}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within an AlertProvider');
  }
  return context;
};
