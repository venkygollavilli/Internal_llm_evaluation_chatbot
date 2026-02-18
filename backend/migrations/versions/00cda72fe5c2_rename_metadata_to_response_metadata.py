"""rename_metadata_to_response_metadata

Revision ID: 00cda72fe5c2
Revises: fix_feedback_constraint
Create Date: 2026-01-23 13:19:40.801993

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = '00cda72fe5c2'
down_revision: Union[str, Sequence[str], None] = 'fix_feedback_constraint'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema - rename metadata column to response_metadata."""
    # Rename the column from 'metadata' to 'response_metadata'
    op.alter_column('messages', 'metadata',
                    new_column_name='response_metadata',
                    existing_type=postgresql.JSONB(astext_type=sa.Text()),
                    existing_nullable=True)


def downgrade() -> None:
    """Downgrade schema - rename response_metadata back to metadata."""
    # Rename the column back from 'response_metadata' to 'metadata'
    op.alter_column('messages', 'response_metadata',
                    new_column_name='metadata',
                    existing_type=postgresql.JSONB(astext_type=sa.Text()),
                    existing_nullable=True)
