import { useEffect, useRef, useState } from "react";

export function Modal({
    isOpen,
    onClose,
    title = "Create a bet topic",
    groups = [],
    groupsError,
    submitError,
    isSubmitting = false,
    onSubmit
}) {
    const dialogueRef = useRef(null);

    useEffect(() => {
        const dialogue = dialogueRef.current;

        if (!dialogue) return;

        if (isOpen && !dialogue.open) {
            dialogue.showModal();
        } else if (!isOpen && dialogue.open) {
            dialogue.close();
        }
    }, [isOpen]);

    function handleBackdropClick(event) {
        if (event.target === dialogueRef.current) {
            onClose();
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const created = await onSubmit?.({
            title: formData.get("betTitle"),
            group_id: formData.get("groupId")
        });

        if (created) {
            form.reset();
        }
    }

    return (
        <dialog
            ref={dialogueRef}
            className="modal-dialog"
            aria-labelledby="bet-modal-title"
            onClose={onClose}
            onClick={handleBackdropClick}
        >
            <div className="modal-header">
                <div>
                    <p className="eyebrow">A LITTLE FRIENDLY COMPETITION</p>
                    <h2 id="bet-modal-title">{title}</h2>
                </div>
                <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">
                    ×
                </button>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
                <label className="form-field">
                    Topic
                    <input
                        name="betTitle"
                        type="text"
                        placeholder="What is the group betting on?"
                        maxLength={120}
                        required
                    />
                </label>

                <label className="form-field">
                    Group
                    <select name="groupId" defaultValue="" required disabled={groups.length === 0}>
                        <option value="" disabled>Select a group</option>
                        {groups.map((group) => (
                            <option key={group.id} value={group.id}>
                                {group.group_name}
                            </option>
                        ))}
                    </select>
                </label>

                {groupsError && <p className="form-error" role="alert">{groupsError}</p>}
                {!groupsError && groups.length === 0 && (
                    <p className="form-hint">Create or join a group before adding a topic.</p>
                )}
                {submitError && <p className="form-error" role="alert">{submitError}</p>}

                <div className="modal-actions">
                    <button className="button button-secondary" type="button" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="button button-primary" type="submit" disabled={isSubmitting || groups.length === 0}>
                        {isSubmitting ? "Creating…" : "Create topic"}
                    </button>
                </div>
            </form>
        </dialog>
    );
}