type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

const Modal = ({ open, onClose, children }: ModalProps) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button onClick={onClose}>✖</button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
