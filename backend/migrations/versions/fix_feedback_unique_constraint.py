"""fix feedback unique constraint to allow per-user feedback

Revision ID: fix_feedback_constraint
Revises: 531041050cd5
Create Date: 2026-01-08 18:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'fix_feedback_constraint'
down_revision: Union[str, Sequence[str], None] = '531041050cd5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    # Get the connection to check existing constraints
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    
    # Find the existing unique constraint on message_id
    # PostgreSQL auto-generates names as {table}_{column}_key
    existing_constraints = inspector.get_unique_constraints('message_feedback')
    message_id_constraint_name = None
    
    for constraint in existing_constraints:
        if 'message_id' in constraint['column_names'] and len(constraint['column_names']) == 1:
            message_id_constraint_name = constraint['name']
            break
    
    # Drop the old unique constraint on message_id only if it exists
    if message_id_constraint_name:
        try:
            op.drop_constraint(message_id_constraint_name, 'message_feedback', type_='unique')
        except Exception:
            # Constraint might not exist or already dropped
            pass
    else:
        # Fallback: try common PostgreSQL auto-generated names
        for name in ['message_feedback_message_id_key']:
            try:
                op.drop_constraint(name, 'message_feedback', type_='unique')
                break
            except Exception:
                pass
    
    # Add composite unique constraint on (message_id, user_id)
    op.create_unique_constraint(
        'uq_message_user_feedback',
        'message_feedback',
        ['message_id', 'user_id']
    )
    
    # Add indexes for better query performance (only if they don't exist)
    # Check if indexes already exist before creating
    existing_indexes = [idx['name'] for idx in inspector.get_indexes('message_feedback')]
    
    if 'ix_message_feedback_message_id' not in existing_indexes:
        op.create_index(
            'ix_message_feedback_message_id',
            'message_feedback',
            ['message_id']
        )
    
    if 'ix_message_feedback_user_id' not in existing_indexes:
        op.create_index(
            'ix_message_feedback_user_id',
            'message_feedback',
            ['user_id']
        )


def downgrade():
    # Remove indexes
    op.drop_index('ix_message_feedback_user_id', 'message_feedback')
    op.drop_index('ix_message_feedback_message_id', 'message_feedback')
    
    # Drop composite unique constraint
    op.drop_constraint('uq_message_user_feedback', 'message_feedback', type_='unique')
    
    # Restore old unique constraint on message_id only
    op.create_unique_constraint(
        'message_feedback_message_id_key',
        'message_feedback',
        ['message_id']
    )
