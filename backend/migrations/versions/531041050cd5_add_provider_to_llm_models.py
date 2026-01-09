"""add provider to llm_models

Revision ID: 531041050cd5
Revises: 4eb6e3df0953
Create Date: 2026-01-08 16:20:11.248878

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '531041050cd5'
down_revision: Union[str, Sequence[str], None] = '4eb6e3df0953'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column(
        "llm_models",
        sa.Column(
            "provider",
            sa.String(length=50),
            nullable=False,
            server_default="azure"
        )
    )


def downgrade():
    op.drop_column("llm_models", "provider")

